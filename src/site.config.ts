export const site = {
  title: "raonsol's devlog",
  description: "raonsol's devlog",
  author: "raonsol",
  lang: "ko",
  links: {
    github: "https://github.com/raonsol",
    rss: "/rss.xml",
  },
  // utterances 댓글: 이 저장소에 utterances 앱(https://github.com/apps/utterances)이
  // 설치되어 있어야 한다. 비우면 댓글 영역을 그리지 않는다.
  comments: {
    repo: "",
    issueTerm: "pathname",
  },
} as const;
