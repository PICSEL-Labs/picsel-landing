// Notion Tasks ↔ GitHub 연동. 워크플로에서 actions/github-script로 불러 쓴다.
const PREFIX = 'PIC';
const PROP = { status: '상태', id: 'ID', pr: 'PR', title: '주차(Tasks)' };
const S = { doing: '진행 중', review: '검토중', done: '완료' };

// feat/PIC-3/update-modal → 3, 번호 없으면 null
export function taskNumber(branch) {
  const m = branch.match(new RegExp(`(?:^|/)${PREFIX}-(\\d+)(?=/|$)`, 'i'));
  return m ? Number(m[1]) : null;
}

// PR이 닫힐 때: 같은 번호로 남은 작업을 보고 상태를 정한다
export function statusAfterClose({ merged, otherOpenPrs, remainingBranches }) {
  if (otherOpenPrs > 0) return S.review;
  if (remainingBranches > 0 || !merged) return S.doing;
  return S.done;
}

async function notion(path, method, body) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
      'Notion-Version': '2025-09-03',
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Notion ${res.status}: ${json.message}`);
  return json;
}

async function findTask(n) {
  const { results } = await notion(`data_sources/${process.env.NOTION_DATA_SOURCE_ID}/query`, 'POST', {
    filter: { property: PROP.id, unique_id: { equals: n } },
  });
  return results[0] ?? null;
}

const plain = (page, prop) => page.properties[prop]?.[prop === PROP.title ? 'title' : 'rich_text']?.map((r) => r.plain_text).join('') ?? '';

async function updateTask(page, status, pr) {
  const properties = { [PROP.status]: { status: { name: status } } };
  if (pr && !page.properties[PROP.pr].rich_text.some((r) => r.href === pr.html_url)) {
    const prev = page.properties[PROP.pr].rich_text.map((r) => ({ type: 'text', text: r.text, annotations: r.annotations }));
    properties[PROP.pr] = {
      rich_text: [
        ...prev,
        ...(prev.length ? [{ type: 'text', text: { content: '\n' } }] : []),
        { type: 'text', text: { content: `#${pr.number} ${pr.title}`, link: { url: pr.html_url } } },
      ],
    };
  }
  await notion(`pages/${page.id}`, 'PATCH', { properties });
}

// notion-sync.yml: 브랜치 생성 → 진행 중, PR 올림 → 검토중, PR 닫힘 → 남은 작업 보고 결정
export async function syncStatus({ github, context, core }) {
  const { owner, repo } = context.repo;
  const pr = context.payload.pull_request;
  const branch = context.eventName === 'create' ? context.payload.ref : pr.head.ref;
  const n = taskNumber(branch);
  if (n === null) return core.info(`번호 없는 브랜치라 건너뜀: ${branch}`);

  const page = await findTask(n);
  if (!page) return core.warning(`Notion에 ${PREFIX}-${n} Task가 없음 (브랜치 ${branch})`);

  let status;
  if (context.eventName === 'create') status = S.doing;
  else if (context.payload.action !== 'closed') status = S.review;
  else {
    const merged = pr.merged;
    const openPrs = await github.paginate(github.rest.pulls.list, { owner, repo, state: 'open', per_page: 100 });
    const branches = await github.paginate(github.rest.repos.listBranches, { owner, repo, per_page: 100 });
    status = statusAfterClose({
      merged,
      otherOpenPrs: openPrs.filter((p) => p.number !== pr.number && taskNumber(p.head.ref) === n).length,
      // 병합 직후엔 자동 삭제 전이라 이 PR의 브랜치가 아직 남아 있을 수 있어 뺀다
      remainingBranches: branches.filter((b) => taskNumber(b.name) === n && !(merged && b.name === branch)).length,
    });
  }

  await updateTask(page, status, context.payload.action === 'opened' ? pr : null);
  core.info(`${PREFIX}-${n} → ${status} (${context.eventName}${pr ? ` #${pr.number} ${context.payload.action}` : ''})`);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// release-summary.yml: develop → main 병합 시 포함된 Task를 Slack으로 요약
export async function releaseSummary({ github, context, core }) {
  const { owner, repo } = context.repo;
  const release = context.payload.pull_request;
  // shortcut: PR 커밋 목록 API는 최대 250개까지만 준다, 릴리스가 더 커지면 compare API로 바꾼다
  const commits = await github.paginate(github.rest.pulls.listCommits, { owner, repo, pull_number: release.number, per_page: 100 });

  const prs = new Map();
  for (const c of commits) {
    const { data } = await github.rest.repos.listPullRequestsAssociatedWithCommit({ owner, repo, commit_sha: c.sha });
    for (const p of data) if (p.merged_at && p.base.ref === release.head.ref) prs.set(p.number, p);
  }

  const tasks = new Map();
  const loose = [];
  for (const p of prs.values()) {
    const n = taskNumber(p.head.ref);
    if (n === null) loose.push(p);
    else (tasks.get(n) ?? tasks.set(n, []).get(n)).push(p);
  }

  const lines = [`🚀 *배포* <${release.html_url}|#${release.number} ${esc(release.title)}>`];
  for (const [n, list] of [...tasks].sort((a, b) => a[0] - b[0])) {
    const page = await findTask(n);
    const name = page ? `<${page.url}|${esc(plain(page, PROP.title))}>` : '(Notion에 없음)';
    lines.push(`• ${PREFIX}-${n} ${name} — ${list.map((p) => `<${p.html_url}|#${p.number}>`).join(' ')}`);
  }
  if (loose.length) lines.push('', '*번호 없는 PR*', ...loose.map((p) => `• <${p.html_url}|#${p.number} ${esc(p.title)}>`));
  if (prs.size === 0) lines.push('포함된 PR을 찾지 못했어요.');

  const res = await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: lines.join('\n') }),
  });
  if (!res.ok) throw new Error(`Slack ${res.status}: ${await res.text()}`);
  core.info(lines.join('\n'));
}
