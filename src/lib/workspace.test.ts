import {expect,it} from 'vitest';
import {blankProfile,parseWorkspace,makeCompleteKit,readFavorites} from './workspace';
import {generateReadme} from './markdown';
import {generateThemeAssets} from './svgAssets';
it('new profile is empty without example details',()=>{const p=blankProfile();expect(p.username).toBe('');expect(p.email).toBe('');expect(p.projects).toEqual([]);});
it('validates imported workspaces and user input without executing it',()=>{expect(()=>parseWorkspace('{"profile":{},"theme":"__proto__"}')).toThrow(); const work=parseWorkspace(JSON.stringify({theme:'cosmic',profile:{name:'<script>no</script>',projects:[{name:'Project',progress:200}],skills:[3,'Rust']}}));expect(work.profile.projects[0].progress).toBe(100);expect(work.profile.skills).toEqual(['Rust']);expect(generateReadme(work.theme,work.profile)).not.toContain('<script>');});
it('includes the markdown and all asset files in a single complete kit',()=>{const p={...blankProfile(),name:'Test',username:'tester'};const assets=generateThemeAssets('blueprint',p);const z=new TextDecoder().decode(makeCompleteKit(generateReadme('blueprint',p),assets));expect(z).toContain('README.md');for(const a of assets)expect(z).toContain('assets/readme/'+a.filename);expect(z).toContain('INSTALL.txt');});
it('filters invalid favorite IDs and deduplicates',()=>expect(readFavorites({getItem:()=>JSON.stringify(['cosmic','cosmic','__proto__','bad'])})).toEqual(['cosmic']));
