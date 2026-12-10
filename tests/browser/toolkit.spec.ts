import {test,expect} from '@playwright/test';
const key='viva-toolkit-v1';
test('catalog favorites, keyboard and drag ordering, quick access and persistence',async({page})=>{
 await page.goto('/');await expect(page.locator('.catalog .tool-card')).toHaveCount(57);
 await expect(page.locator('.filters button')).toHaveCount(6);await expect(page.getByText('Coming soon',{exact:true})).toHaveCount(0);
 for(const name of ['Merge PDF','Split PDF','Rotate PDF'])await page.getByRole('button',{name:`Favorite ${name}`,exact:true}).click();
 await page.getByRole('button',{name:'Favorites only',exact:true}).click();await expect(page.locator('.catalog .tool-card')).toHaveCount(3);
 await page.goto('/my-toolkit');await page.getByRole('button',{name:'Move Merge PDF down',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(page.locator('.favorite-list h3')).toHaveText(['Split PDF','Merge PDF','Rotate PDF']);
 await page.locator('.favorite-list>li').nth(2).dragTo(page.locator('.favorite-list>li').first());
 await expect(page.locator('.favorite-list h3')).toHaveText(['Rotate PDF','Split PDF','Merge PDF']);await page.reload();
 await expect(page.locator('.favorite-list h3')).toHaveText(['Rotate PDF','Split PDF','Merge PDF']);
 await page.getByRole('button',{name:'Unfavorite Split PDF',exact:true}).click();await expect(page.locator('.favorite-list h3')).toHaveText(['Rotate PDF','Merge PDF']);
 await page.goto('/');await expect(page.locator('.quick-columns').first().locator('div').first().locator('li')).toHaveText(['Rotate PDF','Merge PDF']);
});
test('visit counts and recency, clear history preserves favorites, cross-tab synchronization',async({page,context})=>{
 await page.goto('/tools/pdf-merge');await page.getByRole('button',{name:'Favorite Merge PDF',exact:true}).click();await page.goto('/tools/pdf-split');await page.goto('/tools/pdf-merge');await page.goto('/my-toolkit');
 await expect(page.locator('.usage-history .quick-columns>div').nth(1).locator('li').first()).toContainText('Merge PDF 2 visits');
 const other=await context.newPage();await other.goto('/my-toolkit');await other.getByRole('button',{name:'Clear usage history',exact:true}).click();await expect(page.locator('.usage-history li')).toHaveCount(0);await expect(page.locator('.favorite-list h3')).toHaveText(['Merge PDF']);
 const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);expect(stored).toEqual({version:1,favorites:['pdf-merge'],usage:{}});await other.close();
});
test('malformed storage, bounded known IDs, denied storage, mobile Nepali dark theme',async({page})=>{
 await page.addInitScript(k=>{localStorage.setItem(k,JSON.stringify({version:1,favorites:['pdf-merge','unknown','pdf-merge'],usage:{unknown:{count:1,last:Date.now()},'pdf-split':{count:-1,last:Date.now()}}}))},key);
 await page.goto('/my-toolkit');await expect(page.locator('.favorite-list h3')).toHaveText(['Merge PDF']);await expect(page.locator('.usage-history li')).toHaveCount(0);
 await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Denied','QuotaExceededError')}});
 await page.getByRole('button',{name:'Unfavorite Merge PDF',exact:true}).click();await expect(page.getByText('Storage is blocked or full; changes are session-only.')).toBeVisible();await page.getByRole('link',{name:'Browse tools →',exact:true}).click();
 await page.getByRole('button',{name:'Favorite Split PDF',exact:true}).click();await page.getByRole('button',{name:'Favorite Rotate PDF',exact:true}).click();await page.getByRole('link',{name:'My Toolkit',exact:true}).first().click();await expect(page.locator('.favorite-list h3')).toHaveText(['Split PDF','Rotate PDF']);
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Switch to Nepali'}).click();await page.getByRole('button',{name:'थिम बदल्नुहोस्'}).click();await expect(page.getByRole('heading',{name:'मेरो उपकरण',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'test-results/toolkit-mobile.png',fullPage:true});
});
test('stored history schema contains only known IDs, counts and timestamps',async({page})=>{await page.goto('/tools/office-word-count');await expect(page.locator('.visit-bar')).toBeVisible();await page.goto('/my-toolkit');const data=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);expect(Object.keys(data).sort()).toEqual(['favorites','usage','version']);expect(Object.keys(data.usage)).toEqual(['office-word-count']);expect(Object.keys(data.usage['office-word-count']).sort()).toEqual(['count','last']);expect(data.usage['office-word-count'].count).toBe(1)});
