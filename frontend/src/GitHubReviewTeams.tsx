import React from "react";

export type ReviewTeam = { ID: number; Slug: string };
export function GitHubReviewTeams({locale, repo, owner, security}: {
  locale:string; repo:string; owner?: ReviewTeam; security?: ReviewTeam;
}) {
  if(!owner && !security) return null;
  const org=repo.split("/")[0];
  const link=(team:ReviewTeam,role:string)=>(
    <a href={"https://github.com/orgs/"+encodeURIComponent(org)+"/teams/"+encodeURIComponent(team.Slug)+"/members"}
      target="_blank" rel="noreferrer" title={"GitHub ID · "+team.ID}>
      {role} · @{team.Slug}
    </a>
  );
  return <span className="pc-review-teams">
    {owner && link(owner,locale==="zh-CN"?"负责人团队":locale==="ja-JP"?"責任者チーム":"Owner team")}
    {security && link(security,locale==="zh-CN"?"安全审核团队":locale==="ja-JP"?"セキュリティチーム":"Security team")}
  </span>;
}
