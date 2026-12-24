import type { ZipFile } from './zip';
const checkout='actions/checkout@11d5960a326750d5838078e36cf38b85af677262';
const snakeAction='Platane/snk/svg-only@d8f6715049803e982ee5ff501b6b9b7d5deeb09b';
function placeholder(label:string){return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="100" viewBox="0 0 840 100"><rect width="840" height="100" rx="12" fill="#17202a"/><text x="24" y="44" fill="#e4f0f7" font-size="20" font-family="sans-serif">${label}</text><text x="24" y="72" fill="#aab8c3" font-size="15" font-family="sans-serif">Waiting for first successful workflow run</text></svg>`;}
const commitStep=`      - name: Commit generated assets only
        run: |
          git config user.name "readmeforge[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add assets/readme/forge-*.svg assets/readme/forge-game.json 2>/dev/null || git add assets/readme/forge-*.svg
          if ! git diff --cached --quiet; then git commit -m "Refresh READMEForge artwork"; git push; fi
`;
const statsPython=`import json, os, urllib.request, datetime, html
from pathlib import Path
from collections import Counter
owner=os.environ["FORGE_USER"]
headers={"Accept":"application/vnd.github+json","User-Agent":"READMEForge","Authorization":"Bearer "+os.environ["GITHUB_TOKEN"]}
def fetch(path):
 req=urllib.request.Request("https://api.github.com"+path,headers=headers)
 with urllib.request.urlopen(req,timeout=25) as response: return json.load(response)
data=fetch("/users/"+owner)
root=Path("assets/readme")
root.mkdir(parents=True,exist_ok=True)
stamp=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
def svg(name,title,rows):
 h=84+44*len(rows)
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="840" height="{h}" viewBox="0 0 840 {h}"><rect width="840" height="{h}" rx="12" fill="#17202a"/><text x="24" y="34" fill="#daebf4" font-family="sans-serif" font-weight="bold" font-size="20">{html.escape(title)}</text>']
 for i,(label,value) in enumerate(rows):
  y=48+i*44
  parts.append(f'<rect x="20" y="{y}" width="800" height="36" rx="5" fill="#263746"/><text x="34" y="{y+24}" fill="#daebf4" font-family="sans-serif" font-size="15">{html.escape(str(label)[:78])}</text><text x="804" y="{y+24}" text-anchor="end" fill="#abef6c" font-family="sans-serif" font-size="16">{html.escape(str(value)[:40])}</text>')
 parts.append(f'<text x="24" y="{h-13}" fill="#b1c0cd" font-family="sans-serif" font-size="12">Public API snapshot • {stamp}</text></svg>')
 (root/name).write_text("".join(parts))
fields=[("Public repositories",data["public_repos"]),("Followers",data["followers"]),("Following",data["following"])]
svg("forge-public-stats.svg","Public GitHub profile",fields)
repos=[]
# Bound network and API consumption to 10 pages of public owned repositories.
for page in range(1,11):
 chunk=fetch("/users/"+owner+"/repos?type=owner&per_page=100&page="+str(page))
 repos.extend(chunk)
 if len(chunk)<100: break
repos=[r for r in repos if not r.get("private")]
top=sorted(repos,key=lambda r:(-r.get("stargazers_count",0),r["name"]))[:5]
svg("forge-top-repos.svg","Top public owned repositories by stars",[(r["name"],str(r.get("stargazers_count",0))+" stars") for r in top] or [("No public repositories","—")])
stars=sum(r.get("stargazers_count",0) for r in repos)
milestones=[]
for name,count,threshold in [("Builder — 10 public repositories",data["public_repos"],10),("Open source — 50 public repositories",data["public_repos"],50),("Community — 10 followers",data["followers"],10),("Community — 100 followers",data["followers"],100),("Starred work — 10 stars (scanned repos)",stars,10)]:
 if count>=threshold:milestones.append((name,"Earned"))
svg("forge-trophies.svg","READMEForge public milestones (not GitHub awards)",milestones or [("No listed milestones earned yet","—")])
events=fetch("/users/"+owner+"/events/public?per_page=100")
counts=Counter(e.get("created_at","")[:10] for e in events if e.get("created_at"))
days=sorted(counts.items(),reverse=True)[:14][::-1]
if days:
 maximum=max(v for _,v in days)
 parts=['<svg xmlns="http://www.w3.org/2000/svg" width="840" height="240" viewBox="0 0 840 240"><rect width="840" height="240" rx="12" fill="#17202a"/><text x="20" y="29" fill="#daebf4" font-family="sans-serif" font-size="18">Recent public events by day · latest 100 returned</text>']
 for i,(day,count) in enumerate(days):
  step=790/len(days);x=25+i*step;bar=128*count/maximum
  parts.append(f'<rect x="{x:.1f}" y="{185-bar:.1f}" width="{step-9:.1f}" height="{bar:.1f}" rx="3" fill="#abef6c"/><text x="{x+(step-9)/2:.1f}" y="{178-bar:.1f}" font-family="sans-serif" font-size="12" text-anchor="middle" fill="#daebf4">{count}</text><text x="{x+(step-9)/2:.1f}" y="205" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#daebf4">{day[5:]}</text>')
 parts.append(f'<text x="20" y="228" fill="#b1c0cd" font-family="sans-serif" font-size="12">Public events snapshot • {stamp}; not total contributions</text></svg>')
 (root/"forge-activity.svg").write_text("".join(parts))
else: svg("forge-activity.svg","Recent public events",[("No recent public events returned","0")])
`;
const gamePython=`import json, os, re, html
from pathlib import Path
root=Path("assets/readme")
root.mkdir(parents=True,exist_ok=True)
path=root/"forge-game.json"
state=json.loads(path.read_text()) if path.exists() else {"board":[""]*9}
board=state["board"]
if len(board)!=9 or not all(x in ("","X","O") for x in board): raise ValueError("Invalid board")
wins=((0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6))
def winner():
 for a,b,c in wins:
  if board[a] and board[a]==board[b]==board[c]: return board[a]
 return "draw" if all(board) else ""
event=json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
title=event.get("issue",{}).get("title","")
if title=="Forge game: reset" and winner():
 board=[""]*9
else:
 match=re.fullmatch(r"Forge game: move ([1-9])",title)
 if match and not winner():
  i=int(match.group(1))-1
  if not board[i]:
   board[i]="X"
   if not winner():
    for n in (4,0,2,6,8,1,3,5,7):
     if not board[n]: board[n]="O"; break
status=winner()
label="Draw — reset to play again" if status=="draw" else status+" wins — reset to play again" if status else "Your turn: X. Choose an empty square."
parts=['<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450"><rect width="450" height="450" rx="16" fill="#17202a"/><text x="20" y="32" fill="#eff7ff" font-family="sans-serif" font-size="16">'+html.escape(label)+'</text>']
for i,mark in enumerate(board):
 x=30+(i%3)*132;y=56+(i//3)*124
 parts.append(f'<rect x="{x}" y="{y}" width="120" height="112" rx="7" fill="#263746"/><text x="{x+60}" y="{y+72}" text-anchor="middle" font-size="42" font-family="sans-serif" fill="#abef6c">{mark or i+1}</text>')
parts.append("</svg>")
path.write_text(json.dumps({"board":board})+"\\n")
(root/"forge-game.svg").write_text("".join(parts))
`;
export function initialGameBoard():string {
 return '<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450"><rect width="450" height="450" rx="16" fill="#17202a"/><text x="20" y="32" fill="#eff7ff" font-family="sans-serif" font-size="16">Your turn: X. Choose a square.</text>'+Array.from({length:9},(_,i)=>{const x=30+i%3*132,y=56+Math.floor(i/3)*124;return `<rect x="${x}" y="${y}" width="120" height="112" rx="7" fill="#263746"/><text x="${x+60}" y="${y+72}" text-anchor="middle" font-family="sans-serif" font-size="42" fill="#abef6c">${i+1}</text>`}).join('')+'</svg>';
}
export function automationFiles(user:string,stats:boolean,snake:boolean,game:boolean):ZipFile[]{
 if(!user||(!stats&&!snake&&!game))return [];
 const fs:ZipFile[]=[];
 if(stats||snake){const steps=[`      - uses: ${checkout}\n`];
 if(stats){steps.push(`      - name: Fetch public profile data
        env:
          FORGE_USER: "${user}"
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        run: python3 .github/readmeforge/public_stats.py
`);fs.push({name:'.github/readmeforge/public_stats.py',data:statsPython},{name:'assets/readme/forge-public-stats.svg',data:placeholder('Public GitHub statistics')},{name:'assets/readme/forge-trophies.svg',data:placeholder('Public milestones')},{name:'assets/readme/forge-activity.svg',data:placeholder('Recent public events')},{name:'assets/readme/forge-top-repos.svg',data:placeholder('Top public repositories')});}
 if(snake){steps.push(`      - name: Generate contribution SVG
        uses: ${snakeAction}
        with:
          github_user_name: "${user}"
          outputs: |
            assets/readme/forge-snake.svg
            assets/readme/forge-snake-dark.svg?palette=github-dark
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`);fs.push({name:'assets/readme/forge-snake.svg',data:placeholder('Contribution snake')},{name:'assets/readme/forge-snake-dark.svg',data:placeholder('Contribution snake · dark')});}
 fs.push({name:'.github/workflows/readmeforge-refresh.yml',data:`name: READMEForge public artwork
on:
  workflow_dispatch:
  schedule:
    - cron: "23 4 * * *"
permissions:
  contents: write
concurrency:
  group: readmeforge-generated-assets
  cancel-in-progress: false
jobs:
  refresh:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
${steps.join('')}${commitStep}`});
 }
 if(game){fs.push({name:'.github/readmeforge/game.py',data:gamePython},{name:'assets/readme/forge-game.json',data:JSON.stringify({board:Array(9).fill('')})},{name:'assets/readme/forge-game.svg',data:initialGameBoard()},{name:'.github/workflows/readmeforge-game.yml',data:`name: READMEForge Tic-tac-toe
on:
  issues:
    types: [opened]
  workflow_dispatch:
permissions:
  contents: write
concurrency:
  group: readmeforge-generated-assets
  cancel-in-progress: false
jobs:
  play:
    if: github.event_name == 'workflow_dispatch' || startsWith(github.event.issue.title, 'Forge game:')
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: ${checkout}
        with:
          ref: \${{ github.event.repository.default_branch }}
      - name: Validate move and render board
        run: python3 .github/readmeforge/game.py
${commitStep}`});}
 return fs;
}
