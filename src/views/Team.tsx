import Footer from '@/widgets/layout/Footer';

// Figma (v2 PICSEL Figma): 팀원소개 — Desktop 792:26826 / Tablet 792:26861 / Mobile 792:26897
const ASSET_DIR = '/assets/team';

type RoleIconName = 'fe' | 'be' | 'pm' | 'gm' | 'pd';

const MEMBERS: { role: string; icon: RoleIconName; ko: string; en?: string }[] =
  [
    { role: 'Front-End Developer', icon: 'fe', ko: '채수린', en: 'Chae Surin' },
    {
      role: 'Front-End Developer',
      icon: 'fe',
      ko: '이명진',
      en: 'Lee Myungjin',
    },
    { role: 'Backend Developer', icon: 'be', ko: '조준희', en: 'Jo Junhee' },
    { role: 'Product Manager', icon: 'pm', ko: '정다은', en: 'Jung Daeun' },
    { role: 'Growth Marketer', icon: 'gm', ko: '박서연', en: 'Park Seoyeon' },
    // The design hides the English name on this card.
    { role: 'Designer', icon: 'pd', ko: '박유리' },
  ];

// 김현중 moved here from the team cards at the team's request; the design only lists the first two.
const ALUMNI = [
  { role: 'Product Manager', ko: '김경진' },
  { role: 'Front-End Developer', ko: '정하나' },
  { role: 'Front-End Developer', ko: '김현중' },
];

interface RoleIconProps {
  icon: RoleIconName;
}

// Sizes 24 / 36 / 48px. The front-end and backend icons are two layers in the design, placed as in Figma.
function RoleIcon({ icon }: RoleIconProps) {
  return (
    <span className="relative flex size-6 items-center justify-center md:size-9 lg:size-12">
      {icon === 'fe' && (
        <img src={`${ASSET_DIR}/role-fe.svg`} alt="" className="w-[80.84%]" />
      )}
      {icon === 'be' && (
        <>
          <img
            src={`${ASSET_DIR}/role-be-gear.svg`}
            alt=""
            className="absolute top-[20.83%] left-[18.75%] w-[62.5%]"
          />
          <img
            src={`${ASSET_DIR}/role-be-star.svg`}
            alt=""
            className="absolute top-[45.41%] left-[43.32%] w-[13.35%] -rotate-90"
          />
        </>
      )}
      {icon !== 'fe' && icon !== 'be' && (
        <img
          src={`${ASSET_DIR}/role-${icon}.svg`}
          alt=""
          className="size-full"
        />
      )}
    </span>
  );
}

interface HeadingProps {
  label: string;
  title: string;
}

function Heading({ label, title }: HeadingProps) {
  return (
    <h2 className="flex flex-col font-extrabold">
      <span className="text-sm leading-[1.5] text-brand md:text-lg lg:text-xl">
        {label}
      </span>
      <span className="text-lg leading-[1.5] text-white md:text-2xl lg:text-[32px]">
        {title}
      </span>
    </h2>
  );
}

const CONTAINER = 'mx-auto w-full max-w-[1280px] px-4 md:px-6 lg:px-16';

export default function Team() {
  return (
    <main className="bg-ink">
      <section className="flex flex-col items-center gap-[60px] py-10 md:py-20 lg:gap-[100px] lg:pb-40">
        <div className="flex w-full flex-col items-center py-7">
          <h1 className="flex items-start">
            <span className="px-1 text-[28px] leading-[1.35] font-extrabold whitespace-nowrap text-pink-100 md:px-2.5 md:text-5xl lg:text-6xl">
              Team <span className="text-brand">PICSEL</span>
            </span>
            <img
              src={`${ASSET_DIR}/sparkle.svg`}
              alt=""
              className="h-8 w-auto md:h-[54px] lg:h-[73px]"
            />
          </h1>
          <div className="flex w-full flex-col items-center gap-4">
            <p className="w-full p-4 text-center text-[13px] leading-[1.5] text-white md:text-lg lg:py-5 lg:text-xl">
              포토부스에서 찍은 특별한 순간을 더 오래 남길 수 있도록
              <br />
              Picsel을 만들어가는 Team Picsel입니다!
              <br />
              앞으로의 Picsel의 꾸준한 성장을 응원해주세요.
            </p>
            {/* The button has no link in the design; it goes to the Instagram account shown in the Footer. */}
            <a
              href="https://www.instagram.com/picsel_kr"
              target="_blank"
              rel="noreferrer"
              className="flex h-10 items-center gap-1 rounded-3xl border border-brand px-4 text-sm leading-[1.5] font-bold text-brand shadow-[0_2px_6px_rgba(0,0,0,0.2)] md:h-[50px] md:px-6 md:text-base">
              <img
                src={`${ASSET_DIR}/icon-instagram-pink.svg`}
                alt=""
                className="size-6 p-[2.2px]"
              />
              Instagram 구경가기
            </a>
          </div>
        </div>

        <div
          className={`${CONTAINER} flex flex-col gap-[18px] md:gap-6 lg:gap-9`}>
          <Heading label="Our Team" title="지금 PICSEL을 이끄는 팀원들" />
          <ul className="grid grid-cols-2 gap-x-[13px] gap-y-4 font-square md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-y-7">
            {MEMBERS.map(m => (
              <li
                key={m.ko}
                className="flex flex-col items-end gap-2 rounded-[10px] border border-white/20 bg-white/[0.04] p-4 md:rounded-xl md:pt-5 md:pr-5 md:pb-4 md:pl-7 lg:gap-5 lg:p-7 lg:pb-4">
                <div className="flex w-full flex-col gap-2 md:gap-3">
                  <p className="text-xs leading-[1.5] font-bold text-brand-high md:text-base lg:text-xl">
                    {m.role}
                  </p>
                  <p className="flex items-end gap-1 md:gap-2">
                    <span className="text-base leading-[1.4] font-extrabold whitespace-nowrap text-white md:text-xl lg:text-2xl">
                      {m.ko}
                    </span>
                    {m.en && (
                      <span className="text-[10px] leading-[1.4] text-text-low md:text-sm lg:text-base">
                        {m.en}
                      </span>
                    )}
                  </p>
                </div>
                <RoleIcon icon={m.icon} />
              </li>
            ))}
          </ul>
        </div>

        <div className={`${CONTAINER} flex flex-col gap-6 lg:gap-9`}>
          <Heading label="Thanks to" title="PICSEL의 성장을 함께 해주신 분들" />
          <ul className="grid grid-cols-2 gap-[13px] font-square font-bold md:flex md:flex-wrap md:gap-5">
            {ALUMNI.map(a => (
              <li
                key={a.ko}
                className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-5 md:gap-5 md:rounded-[10px] md:p-7">
                <p className="text-xs leading-[1.5] whitespace-nowrap text-[#e5e6e9] md:text-base">
                  {a.role}
                </p>
                <p className="text-sm leading-[1.4] text-white md:text-base">
                  {a.ko}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Footer isDark />
    </main>
  );
}
