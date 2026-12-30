const shapes={
 home:'M3 11 12 3 21 11V20H15V14H9V20H3Z',
 weight:'M3 8V16M6 5V19M18 5V19M21 8V16M6 12H18',
 book:'M2 5Q8 3 12 7Q16 3 22 5V20Q16 18 12 21Q8 18 2 20ZM12 7V20',
 hero:'M4 20Q5 14 12 14Q19 14 20 20ZM17 7A5 5 0 1 1 7 7A5 5 0 0 1 17 7',
 setting:'M4 6H14M19 6H21M3 12H6M11 12H21M4 18H15M19 18H21M18 6A2 2 0 1 1 14 6A2 2 0 1 1 18 6M10 12A2 2 0 1 1 6 12A2 2 0 1 1 10 12M19 18A2 2 0 1 1 15 18A2 2 0 1 1 19 18',
 next:'M9 5 16 12 9 19',close:'M5 5 19 19M19 5 5 19',check:'M4 13 10 19 21 6',
 bolt:'M13 2 4 14H11L10 22 20 9H13Z',
 run:'M18 4A1.4 1.4 0 1 1 15.2 4A1.4 1.4 0 1 1 18 4M4 10 8 6 14 8 17 12 21 11M14 8 10 14 16 16 16 21M10 14 6 19H2',
 star:'M12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9Z',
 camera:'M3 5H15V19H3ZM15 10 21 6V18L15 14',
 play:'M7 4 20 12 7 20Z',pause:'M8 5V19M16 5V19',
 time:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6V12L16 14',
 shield:'M12 2 21 5V11Q21 18 12 22Q3 18 3 11V5Z',
 spark:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 3ZM19 2V8M16 5H22',
 flame:'M12 22C1 22 2 10 8 6Q7 11 11 11Q16 7 12 2C23 6 24 22 12 22Z',
 bell:'M4 17H20L18 14V9A6 6 0 0 0 6 9V14ZM10 21H14',
 pin:'M19 10Q19 15 12 22Q5 15 5 10A7 7 0 1 1 19 10M14 10A2 2 0 1 1 10 10A2 2 0 1 1 14 10',
 minus:'M5 12H19',plus:'M5 12H19M12 5V19',flag:'M5 21V4Q8 1 13 4Q17 6 21 3V14Q16 17 12 14Q9 12 5 14',
}
export const icon=(name,size=22)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(['flame','play','bolt','star'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[name]+'"/></svg>'
// Adapted from open-ui/open-ui, src/switch/switch.tpl.html and switch.less (MIT).
export const toggle=(id,title,checked)=>'<label class="row"><b>'+title+'</b><span class="ui-switch"><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'><span class="ui-label"></span><span class="ui-indicator"></span></span></label>'
