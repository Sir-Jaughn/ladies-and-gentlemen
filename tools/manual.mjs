import {writeFileSync} from 'node:fs'
import {chapters,tables} from '../foundry-system/book.mjs'
const manual=['# Ladies & Gentlemen','Field manual · 0.3.0',...chapters.flatMap(([title,...body],i)=>['## '+(i+1)+'. '+title,...body]),...tables.map(([head,...rows])=>[head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'))].join('\n\n')
writeFileSync(new URL('../rulebook/Field-Manual.md',import.meta.url),manual+'\n')
