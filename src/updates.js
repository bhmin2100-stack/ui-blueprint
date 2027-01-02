// Use the Korean calendar day for both offline copies and the scheduled update.
export const additions={
  '2027-01-02':['linkedCursor','columnMapping','semanticZoom'],
  '2027-01-01':['pareto','rangeStats','tearOff'],
  '2026-12-31':['zProjection','savedFilters','shortcutEditor'],
  '2026-12-30':['lasso','pinColumn','renamePreview'],
  '2026-12-29':['thkMap','fdcTrend','wfThk','lotThk','thkProfile','thkRange','thkDelta','fdcTrace','runOverlay','chamberThk','fdcThk','siteTrend','snapLayouts','ruleBuilder','lineProfile'],
  '2026-12-28':['jumpList','errorSummary','threshold'],
  '2026-12-27':['keyTips','transfer','brush']
}

export const addedOn=Object.fromEntries(Object.entries(additions).flatMap(
  ([date,ids])=>ids.map(id=>[id,date])
))
export function recentIds(now=Date.now()){
  const day=86400000
  const today=Math.floor((now+9*3600000)/day)
  return Object.keys(additions).filter(date=>{
    const age=today-Date.parse(date)/day
    return age>=0&&age<7
  }).sort().reverse().flatMap(date=>additions[date])
}
export const newIds=new Set(recentIds())
export const newGroup='새로 추가'
