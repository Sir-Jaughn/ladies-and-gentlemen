import {writeFileSync} from 'node:fs'
import {reading as chapters,tables} from '../foundry-system/book.mjs'
const manual=['# Ladies & Gentlemen','Field manual · 0.6.0',...chapters.flatMap(([title,...body],i)=>['## '+i+'. '+title,...body]),...tables.map(([head,...rows])=>[head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'))].join('\n\n')
writeFileSync(new URL('../rulebook/Field-Manual.md',import.meta.url),manual+'\n')
