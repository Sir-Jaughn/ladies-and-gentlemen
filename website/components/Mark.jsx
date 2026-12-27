import React from 'react'
import {emblem} from '../../foundry-system/insignia.mjs'

const lines={
  brush:'M7 15 19 3q3-2 2 2L11 17M7 15c-4 0-1 5-5 6 5 1 10 0 9-4z',
  clip:'M8 13 15 6a2 2 0 0 1 3 3L9 18a4 4 0 0 1-6-6l9-9a6 6 0 0 1 9 9l-9 9',
  quill:'M3 21 17 7M6 18C5 7 14 3 22 2c-.4 4-1.4 7-3.5 10l-4 .5 2 1.6C14 17 10 18 6 18Z',
  folder:'M2 18V5h8l2 3h9v3M2 19l2.5-8h18L20 19z',
  arrow:'M3 12h18M15 6l6 6-6 6',
  key:'M10 14a4.7 4.7 0 1 1-6.64 6.65A4.7 4.7 0 0 1 10 14ZM10 14 21 3m-2 2 3 3m-6 0 2 2',
  lens:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  dice:'M12 2 22 9 18 19 12 22 6 19 2 9ZM2 9 12 12 22 9M12 12V22M6 19 7 6M18 19 17 6',
  plus:'M4 12h16M12 4v16',
  import:'M3 16v5h18v-5M12 3v12m-5-5 5 5 5-5',
  export:'M3 16v5h18v-5M12 15V3M7 8l5-5 5 5',
  refresh:'M20 10a8 8 0 1 0-.7 6M20 4v6h-6',
  close:'M5 5l14 14M5 19 19 5',
  menu:'M3 6h18M3 12h18M3 18h18',
  down:'m5 9 7 7 7-7'
}
export function Mark({name}){
  if(!lines[name])return <span className="symbol" aria-hidden="true" dangerouslySetInnerHTML={{__html:emblem(name)}}/>
  return <svg aria-hidden="true" className="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={lines[name]}/></svg>
}
