"""Render the shared LnG manual. Run after tools/manual.mjs with Node, ReportLab and the Windows fonts available."""
import json, os, subprocess
from html import escape
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

base=Path(__file__).resolve().parents[1]
out=base/'foundry-system'/'Field-Manual.pdf'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {reading,tables} from './foundry-system/book.mjs'
import {leafGuides,starts,volume} from './foundry-system/rule-pages.mjs'
const examples=volume.map((chapter,i)=>chapter.flat().map((page,j)=>Array.isArray(page)&&leafGuides[2*starts[i]+j+1]).filter(Boolean))
import {lessons} from './foundry-system/guide.mjs'
import {certified} from './foundry-system/armory.mjs'
import {engravings} from './foundry-system/engravings.mjs'
import {gear,midnightArms} from './foundry-system/library.mjs'
import {catalog} from './foundry-system/ledger.mjs'
console.log(JSON.stringify({reading,tables,lessons,examples,medicine:Object.values(gear).filter(g=>g.recovery).map(g=>[g.name,g.facts.Skill,g.facts.Recovery,g.facts.Uses,g.facts.Time]),devices:Object.values(gear).filter(g=>g.category==='Gadgets').map(g=>[g.name,g.facts.Skill,g.brief]),issued:Object.entries(gear).filter(([,g])=>g.facts.Collection===certified).map(([k,g])=>[engravings[k],g.name,g.facts.Skill,g.facts.Damage||'Check',g.brief]),arms:midnightArms.map(([,name,s,damage,dist,cap,,note])=>[name,catalog[s].name,damage,dist?dist+' ft':'Reach',cap||'–',note])}))
"""],cwd=base))
reading,lessons,tables=data['reading'],data['lessons'],data['tables']
version=json.loads((out.parent/'system.json').read_text())['version']
for alias,file in [('title','georgia'),('italic','georgiai'),('text','calibri'),('caps','calibrib')]:
    pdfmetrics.registerFont(TTFont(alias,str(Path(os.environ['WINDIR'])/'Fonts'/(file+'.ttf'))))
W,H=595,842
paper='#f8f3e5'
gold='#c2a062'
green='#0d3a33'
ink='#1b2726'
muted='#5a635a'
wine='#844524'
c=Canvas(str(out),pagesize=(W,H),pageCompression=1,invariant=1)
c.setTitle("Ladies & Gentlemen | Field Manual and Play Guide")
c.setAuthor('Ladies & Gentlemen')
def line(x,y,x1,y1,col=gold,w=.65):
    c.setStrokeColor(HexColor(col));c.setLineWidth(w);c.line(x,y,x1,y1)
def rect(x,y,w,h,col):
    c.setFillColor(HexColor(col));c.rect(x,y,w,h,fill=1,stroke=0)
def label(s,x,y,font='text',size=12,col=ink,align='left',width=None):
    s=str(s)
    if width:
        size=min(size,size*width/max(1,pdfmetrics.stringWidth(s,font,size)))
    c.setFont(font,size);c.setFillColor(HexColor(col))
    {'left':c.drawString,'right':c.drawRightString,'mid':c.drawCentredString}[align](x,y,s)
def dial(x,y,r):
    c.saveState();c.translate(x,y)
    for rad in [1,.965,.85,.62,.23]:
        c.setLineWidth(.8);c.setStrokeColor(HexColor(gold));c.circle(0,0,r*rad,stroke=1,fill=0)
    for i in range(60):
        line(0,r*.94,0,r*(.77 if i%5==0 else .88),gold,1.1 if i%5==0 else .5)
        if i%5==0:line(0,r*.6,0,r*.26,gold,.35)
        c.rotate(6)
    line(0,0,.69*r,.36*r,gold,2);line(0,0,-.42*r,.33*r,gold,3)
    c.rotate(45);rect(-3,-3,6,6,gold);c.restoreState()
def anchor(name,s):
    c.bookmarkPage(name);c.addOutlineEntry(s,name,0)
def start(name,section='FIELD MANUAL'):
    p=c.getPageNumber()
    rect(0,0,W,H,paper)
    rect(0,H-9,W,9,green)
    label('LADIES  &  GENTLEMEN',42,797,'caps',11,green)
    label(section,553,797,'caps',10,wine,'right')
    line(42,784,553,784)
    line(42,49,553,49)
    label('CONTENTS    /    RETURN',42,29,'caps',9,green)
    c.linkRect('', 'toc',(36,15,170,49),relative=0,thickness=0)
    label('THE MIDNIGHT EDITION     /     '+version,296,29,'caps',9,muted,'mid')
    label(f'{p:02}',552,27,'italic',14,wine,'right')
    anchor('f'+str(p),name)
def heading(title):
    label(title,42,740,'title',28,green,width=510)
def paras(group,sz,render=False,guide=False):
    y=752
    for j in group:
        if guide:
            key,title,tag,n,body,_=lessons[j]
            cap='PLAY GUIDE   /   '+title.upper()+'    •    CH. '+str(n)
            title=tag
        else:
            title,*body=reading[j]
            cap=('CHAPTER    '+f'{j:02}') if j else 'ORIENTATION'
            if j==continuation:cap='CHAPTER    19    /    CONTINUED'
        if render:
            label(cap,43,y,'caps',10,wine)
            label(title,42,y-33,'title',min(27,sz*2.1),green,width=510)
        y-=48
        for row in body:
            s=(row[0]+'   /   '+row[1]) if guide else row
            highlight=s.startswith('Example') or s.startswith('House')
            a=escape(s)
            if guide:a='<font name="caps" color="'+green+'">'+escape(row[0])+'</font>   '+escape(row[1].replace('♠ Salon','Salon'))
            if not guide and ' · ' in s and len(s.split(' · ')[0])<28:
                a='<font name="caps" color="'+wine+'">'+escape(s.split(' · ')[0])+'</font>  ·  '+escape(s.split(' · ',1)[1])
            para=Paragraph(a,ParagraphStyle('body',fontName='text',fontSize=sz,leading=sz*1.32,textColor=HexColor(ink)))
            w,h=para.wrap(486 if highlight else 510,1000)
            y-=h
            if render:
                if highlight:line(44,y,44,y+h,gold,2.2)
                para.drawOn(c,56 if highlight else 43,y)
            y-=sz*.61
        y-=22
    return y+25
# Use the remaining space for complete examples. Keep every page number and
# the paragraph size selected for the rules, even when no example fits.
def case_notes(rows,y):
    for j in rows:
        if j>=len(data['examples']):continue
        for title,*body in data['examples'][j]:
            parts=[]
            for s in body:
                lead,sep,detail=s.partition(' · ')
                a=escape(s)
                if sep:
                    a='<font name="caps" color="'+wine+'">'+escape(lead)+'</font>  ·  '+escape(detail)
                para=Paragraph(a,ParagraphStyle('case',fontName='text',fontSize=12.5,leading=15.5,textColor=HexColor(ink)))
                _,h=para.wrap(482,1000)
                parts.append((para,h))
            height=40+sum(h+6 for _,h in parts)
            if y-height<61:continue
            rect(42,y-height,511,height,'#eee5cf')
            line(42,y,553,y)
            label(title,56,y-22,'title',15,green,width=482)
            y-=32
            for para,h in parts:
                y-=h
                para.drawOn(c,56,y)
                y-=6
            y-=18
def paginate(rows,guide=False):
    name=lessons[rows[0]][1] if guide else reading[rows[0]][0]
    start(name,'PLAY GUIDE' if guide else 'FIELD MANUAL')
    size=14
    while paras(rows,size,False,guide)<63 and size>9.5:size-=.2
    y=paras(rows,size,True,guide)
    assert y>60,(rows,size)
    if not guide:case_notes(rows,y-6)
    c.showPage()
def grid(rows,cols,x,y,row=20,size=11.8):
    for i,cells in enumerate(rows):
        rect(x,y-row,sum(cols),row,green if not i else '#eae6d7' if i%2 else '#f4efdf')
        tx=x
        for cell,w in zip(cells,cols):
            label(cell,tx+7,y-row*.69,'caps' if not i else 'text',size,paper if not i else ink,width=w-13)
            tx+=w
        y-=row
    return y
# Keep the training examples with their rules. Count the continuation
# when generating links for later chapters, the play guide and reference.
continuation=len(reading)
groups=[[0],[1,2],[3,4],[5,6],[7],[8],[9,10],[11],[12],[13,14],[15],[16],[17,18],[19],[continuation],[20],[21,22],[23],[24]]
gsets=[[0,1],[2,3],[4,5],[6,7]]
# Frontispiece and linked contents
rect(0,0,W,H,'#120e0a')
for i in (22,28):
    for p in [(i,i,W-i,i),(i,H-i,W-i,H-i),(i,i,i,H-i),(W-i,i,W-i,H-i)]:line(*p)
# Foil initials between the two rules of the binding.
for y in (534,706):
    line(168,y,282,y)
    line(313,y,427,y)
    c.saveState()
    c.translate(W/2,y)
    c.rotate(45)
    rect(-5,-5,10,10,gold)
    c.restoreState()
for x,y,font,size,text in [(219,577,'title',121,'L'),(293,587,'italic',71,'&'),(371,577,'title',121,'G')]:
    label(text,x+2,y-2,font,size,'#7e4b19','mid')
    label(text,x,y,font,size,'#edc579','mid')
label('B L A C K W O O D      /      1 9 3 2',W/2,772,'caps',12,gold,'mid')
label('Ladies & Gentlemen',W/2,419,'title',49,'#f1cc82','mid',510)
line(128,389,467,389)
label('Official Agent Field Manual',W/2,312,'italic',34,paper,'mid')
label('R U L E S     /     P L A Y   G U I D E     /     F I E L D   T A B L E S',W/2,251,'caps',11,gold,'mid')
label('Midnight edition    ·    '+version,W/2,110,'italic',15,paper,'mid')
label('OPEN THE REGISTER     ›',W/2,74,'caps',11,gold,'mid')
c.linkRect('','toc',(0,0,W,H),relative=0,thickness=0)
c.showPage()
c.bookmarkPage('toc')
start('Contents','INDEX')
heading('Find your place')
def entry(x,y,w,text,page):
    label(text,x,y,'text',11.8,ink,width=w-25);label(f'{page:02}',x+w,y,'caps',11,wine,'right')
    c.linkRect('','f'+str(page),(x,y-4,x+w,y+12),relative=0,thickness=0)
    line(x,y-6,x+w,y-6,'#ded4b8',.45)
label('RULEBOOK',42,702,'caps',11,wine)
for j,(title,*_) in enumerate(reading):
    entry(42,677-j*23.6,276,str(j).zfill(2)+'   '+title,3+next(i for i,g in enumerate(groups) if j in g))
label('PLAY GUIDE',346,702,'caps',11,wine)
first=3+len(groups)
for i,l in enumerate(lessons):
    entry(346,677-i*24,207,l[1],first+next(j for j,g in enumerate(gsets) if i in g))
label('REFERENCE',346,447,'caps',11,wine)
for i,t in enumerate(['Rolls and projections','Skill directory · I','Skill directory · II','Midnight issue','Certified armory','Armor and shields','Medicine and gadgets']):
    entry(346,420-i*24,207,t,first+len(gsets)+i)
dial(448,199,79)
c.showPage()
split=next(i for i,line in enumerate(reading[19]) if line.startswith('Attribute · '))
reading.append(['Attributes, specialties & talents',*reading[19][split:]])
reading[19]=reading[19][:split]
for group in groups:paginate(group)
for group in gsets:paginate(group,True)
start('Rolls and projections','REFERENCE')
heading('Targets & field values')
label('01   /   SKILL TARGETS',42,705,'caps',10,wine)
grid(tables[0],[64,65,52,65],42,688,22)
label('02   /   SAMPLE AGENT',305,705,'caps',10,wine)
grid(tables[2],[175,73],305,688,20)
label('03   /   DISTANCE',42,357,'caps',10,wine)
grid(tables[1],[148,190,172],42,339,26,13)
label('Read the difficulty before comparing the dice. Drop fractions.',42,177,'italic',13,green)
c.showPage()
skills=tables[3][1:]
for i in range(2):
    start('Skill directory '+str(i+1),'REFERENCE')
    heading('Skill directory   /   '+('I' if i==0 else 'II'))
    for k in range(2):
        offset=i*52+k*26
        rows=[[name,family,n,n//2,n//5] for name,family,n in skills[offset:offset+26]]
        grid([['Skill','Family','Reg','Hard','Ext']]+rows,[97,65,28,31,28],42+k*262,697,22,10)
    label('Use the skill on your sheet if it differs from the starting rating. Round halves and fifths down.',42,75,'italic',11,green,width=510)
    c.showPage()
start('Midnight issue','QUARTERMASTER')
heading('Midnight issue')
grid([['Weapon','Skill','Damage','Range','Load']]+[r[:5] for r in data['arms']],[182,121,77,70,61],42,701,24)
label('NOTES FOR THE TABLE',42,356,'caps',11,wine)
for i,row in enumerate(data['arms']):
    label(row[0]+'   /   '+row[5],42,331-i*22,'text',11.3,ink,width=510)
c.showPage()
start('Ladies & Gentlemen Certified','QUARTERMASTER')
heading('Ladies & Gentlemen Certified')
label('GM approval required. See the weapon entry for alternate uses and limits.',43,709,'italic',13,wine)
for j,(path,name,skill,damage,brief) in enumerate(data['issued']):
    x,y=42+261*(j%2),687-102*(j//2)
    rect(x,y-41,79,41,green)
    c.saveState()
    c.translate(x+39.5,y-20.5)
    c.scale(.092,-.092)
    c.setFillColor(HexColor('#ffdb92'))
    shape=c.beginPath()
    for loop in path.strip('Z').split('Z'):
        coords=iter(map(int,loop[1:].split()))
        shape.moveTo(next(coords),next(coords))
        for px,py in zip(coords,coords):
            shape.lineTo(px,py)
        shape.close()
    c.drawPath(shape,stroke=0,fill=1,fillMode=0)
    c.restoreState()
    label(name,x+89,y-16,'title',14,green,width=159)
    label(skill+'   /   '+damage,x+89,y-33,'caps',10.5,wine,width=159)
    desc=Paragraph(escape(brief),ParagraphStyle('brief',fontName='text',fontSize=10.7,leading=12.9,textColor=HexColor(ink)))
    _,height=desc.wrap(245,100)
    assert height<40,(name,height)
    desc.drawOn(c,x,y-48-height)
    line(x,y-93,x+248,y-93,'#c7b895',.55)
c.showPage()
start('Armor and shields','FIELD TABLES    /    DEFENSE')
heading('When a hit lands')
label('01     CHOOSE THE DEFENSE',42,693,'caps',13,wine)
grid([['Hit type','Check','Bypass','Tier I','Tier II'],['Physical','Armor','Shield','5 charges','10 charges'],['Energy','Shield','Armor','5 charges','10 charges']],[100,100,101,105,105],42,677,28,13)
label('Use the highest equipped tier of each kind. Track the two pools separately.',42,570,'text',13)
label('02     TEST EACH DAMAGING HIT',42,525,'caps',13,wine)
grid([['Ammunition','Roll','Half damage','Full damage'],['Standard','1d2','1   (50%)','2   (50%)'],['High explosive   /   HE','1d100','01–65   (65%)','66–100   (35%)'],['Armor piercing   /   AP','1d100','01–25   (25%)','26–100   (75%)'],['Buckshot','1d2','1   (50%)','2   (50%)'],['Slug','1d100','01–35   (35%)','36–100   (65%)'],['Dragon’s Breath','1d100','01–60   (60%)','61–100   (40%)']],[166,83,131,131],42,508,22,12)
label('Half damage costs 2 charges. Round up. Full damage costs 3 charges.',42,334,'caps',14,green)
label('Spend only what remains. At zero, take full damage and skip the roll.',42,313,'text',13)
label('03     COMPARE THE SAME HIT',42,277,'caps',13,wine)
label('A physical hit deals 7 damage. The defender rolls 62 with 5 armor charges left.',42,254,'text',13)
for i,(load,loss,left) in enumerate([('HE',4,3),('AP',7,2)]):
    y=207-47*i
    label(load,42,y,'title',22,green)
    for j in range(5):
        rect(114+32*j,y-1,26,17,green if j<left else '#d2c6aa')
    label(f'{left} charges left',300,y,'text',14)
    label(f'Lose {loss} HP',552,y,'caps',15,wine,'right')
line(42,131,553,131)
label('Apply a Veil Ward once after the checks. Confirm HP and remaining charges.',42,102,'text',13)
label('These are the default odds. Ask the GM about changes in Foundry.',42,78,'italic',11,muted)
c.showPage()
start('Medicine and gadgets','FIELD TABLES    /    INVENTORY')
heading('At the branch infirmary')
label('Roll 1d100 against the skill. On success, roll recovery once. Cap it at the patient’s maximum.',42,711,'text',12)
label('Spend one use even if the check fails. Check each item’s requirements in the Compendium.',42,691,'text',12)
grid([['Medical supply','Check','Recovery','Uses','Time']]+data['medicine'],[138,108,105,42,118],42,670,18,11)
label('GADGETS    /    KEEP AFTER USE',42,357,'caps',12,wine)
for j,(name,skill,brief) in enumerate(data['devices']):
    x,y=42+260*(j%2),331-68*(j//2)
    label(name+'   /   '+skill,x,y,'caps',12,green,width=246)
    desc=Paragraph(escape(brief),ParagraphStyle('device',fontName='text',fontSize=10.6,leading=12.3,textColor=HexColor(ink)))
    _,height=desc.wrap(245,90)
    assert height<39,(name,height)
    desc.drawOn(c,x,y-6-height)
    line(x,y-51,x+246,y-51,'#c7b895',.55)
c.showPage()
c.save()
print(out.name, 'pages',c.getPageNumber()-1)
