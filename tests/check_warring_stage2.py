"""Verify actual hit targets in the running game. --capture exports the four views once."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from check_web import button, server

ROOT = Path(__file__).resolve().parents[1]


def inspect(page):
    # Use the rendered CTM, hit testing, live pointer handlers and the visible
    # detail panel. Avoid fake API selections or a second copy of the geometry.
    points = page.evaluate("""() => {
      const world=document.getElementById('warring-world'), atlas=Warring361Second;
      const political=document.getElementById('warring-screen').dataset.mode==='political';
      const labels=political?atlas.opening.countries:atlas.opening.regions;
      return Object.entries(political?atlas.countryPoints:atlas.geometry).map(([id,item])=>{
        const p=new DOMPoint(...(item.point??item)).matrixTransform(world.getScreenCTM());
        const cell=document.elementFromPoint(p.x,p.y)?.closest('[data-cell]')?.dataset.cell;
        const hit=political?atlas.opening.cells[cell]?.sovereign:cell;
        return [id,labels[id].name,p.x,p.y,hit,political];
      });
    }""")
    misses=[]
    for key,expected,x,y,hit,political in points:
        page.mouse.click(x,y)
        valid=page.evaluate("""([name,political])=>{
          const detail=document.getElementById('warring-detail');
          const ok=!detail.hidden && detail.querySelector('h2')?.textContent===name &&
            (political || detail.innerText.includes('政治归属'));
          document.getElementById('warring-close-detail').click();
          return ok;
        }""",[expected,political])
        if hit!=key or not valid:
            misses.append((key,expected,hit))
    return len(points),misses


def verify(browser,url,capture=False):
    page=browser.new_page(viewport={'width':1650,'height':1160},device_scale_factor=1.5,service_workers='block')
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto(url+'/index.html')
    button(page,'开始游戏').click()
    button(page,'战国 · 地图开发预览').click()
    page.evaluate('document.fonts.ready')
    folder=ROOT/'docs/warring-stage2'
    if capture:
        folder.mkdir(exist_ok=True)
    for mode in ('political','administrative','natural','combined'):
        page.locator('.warring-modes [data-mode="'+mode+'"]').click()
        if mode in ('political','administrative'):
            count,misses=inspect(page)
            assert not misses,(mode,misses[:6])
            print('PASS',mode,count,'actual SVG targets and detail headings',flush=True)
        if mode=='administrative':
            assert page.locator('.warring-region-name:visible').count()==104
            overlaps=page.locator('.warring-region-name:visible').evaluate_all("""rows=>{
              const rects=rows.map(r=>r.getBoundingClientRect());
              return rows.filter((node,i)=>rects.some((b,j)=>{
                const a=rects[i];
                return i<j && a.bottom>b.top && a.top<b.bottom && a.left<b.right && a.right>b.left;
              })).map(n=>n.textContent);
            }""")
            assert not overlaps,overlaps
        if mode in ('natural','combined'):
            assert page.locator('.warring-ground').is_visible()
            assert page.locator('g[data-type="river"]:visible').count()==13
            assert page.locator('g[data-type="wetland"]:visible').count()==6
            assert page.locator('.warring-summary-sites circle:visible').count()>=8
        if mode=='natural':
            assert page.locator('[data-boundary="political"]').is_hidden()
            page.locator('text[data-feature]').filter(has_text='黄河').click()
            assert '北向渤海' in page.locator('#warring-detail').inner_text()
            button(page,'关闭详情').click()
        if mode=='combined':
            assert page.locator('[data-boundary="political"]').is_visible()
            assert page.locator('[data-boundary="administrative"]').is_visible()
        if capture:
            page.locator('#warring-screen').screenshot(path=folder/(mode+'.png'),animations='disabled')
    assert not errors, errors[:2]
    print('PASS four layer modes, geography detail and district label bounds')
    page.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--capture',action='store_true')
    args=parser.parse_args()
    with server() as url, sync_playwright() as client:
        browser=client.chromium.launch(executable_path=os.getenv('HISTSIM_CHROMIUM'),args=['--no-sandbox'])
        verify(browser,url,args.capture)
        browser.close()
