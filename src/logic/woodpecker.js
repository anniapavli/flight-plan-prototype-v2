export const plants = [
  ['Native berry shrub','03_woodland-native-berry-shrub'],
  ['Oak sapling','04_woodland-oak-sapling'],
  ['Paved surface','05_woodland-paving-choice'],
  ['Decorative gravel','06_woodland-gravel-choice']
];

export const trees = [
  ['Healthy mature tree','A healthy, stable tree provides food and shelter. It could develop nesting cavities as it ages.','01_tree-healthy-mature'],
  ['Safe standing dead tree','Professionals assessed this standing dead tree away from the path as safe to keep. Its soft wood can shelter chicks.','02_tree-safe-standing-dead'],
  ['Unstable tree near a path','This dead tree leans over a busy path. Its instability is a known concern. Leave safety decisions to qualified professionals.','03_tree-unstable-near-path']
];
export const decisions = ['Keep the tree as it is','Remove without assessment','Request professional assessment and management'];
const outcomes = [
  [['success','Keeping a stable mature tree protects food and future nesting habitat.'],
   ['retry','Removal would take away food and shelter from a healthy tree.'],
   ['caution','Professional advice can help, but this tree is already known to be stable. Which choice keeps its habitat?']],
  [['success','Standing dead wood can be soft enough for woodpeckers to excavate a nest. This tree was assessed as safe to keep.'],
   ['retry','Removing every dead tree destroys potential nesting sites. Consider the safety assessment.'],
   ['caution','Professionals have already assessed this tree. Which choice preserves its nesting value?']],
  [['retry','Leaving the known instability unaddressed could endanger people on the path.'],
   ['retry','Immediate removal without assessment could destroy nesting habitat. Experts need to weigh safety and wildlife needs.'],
   ['success','Qualified professionals can manage the risk to visitors and consider nesting birds before work begins.']]
];
export const plans = [
  ['Original footprint','Buildings and roads replace most of the woodland, including potential nesting trees.','04_development-original-plan'],
  ['Partial retention','A fringe of trees remains, but the building footprint still covers the potential nest area.','05_development-partial-plan'],
  ['Revised footprint','After ecological assessment, planners shift buildings around a connected stand of trees and the potential nest area.','06_development-habitat-plan']
];
const impacts = [
  ['retry','Clearing most of the woodland removes food sources and nesting trees. Look for a smaller impact on habitat.'],
  ['caution','Some trees survive, but losing the potential nest area still matters. Reconsider where the buildings go.'],
  ['success','The revision retains more connected habitat and avoids the potential nest area. Further expert review and approvals are still needed.']
];

export function initial() {
  return {stage:0, slots:[null,null], selected:null, restored:false,
    tree:0, inspected:[false,false,false], resolved:[false,false,false],
    plan:0, reviewed:[false,false,false], protected:false, status:'', feedback:''};
}
export function ready(s) {
  return [true,s.restored,s.resolved.every(Boolean) && s.inspected.every(Boolean),
    s.protected && s.reviewed.every(Boolean),false][s.stage];
}
const valid = (items,i) => Number.isInteger(i) && i>=0 && i<items.length;
const set = (items,i,value=true) => items.map((item,n)=>n===i?value:item);
const note = (s,status='',feedback='') => ({...s,status,feedback});

export function update(s,action,value) {
  if (action==='restart') return initial();
  if (action==='next' && ready(s)) return note({...s,stage:s.stage+1});
  if (action==='back' && s.stage>0) return note({...s,stage:s.stage-1});
  if (s.stage===1) {
    if (action==='reset') return note({...s,slots:[null,null],selected:null,restored:false});
    if (s.restored) return s;
    if (action==='select' && valid(plants,value)) {
      if (s.slots.includes(value)) return note(s,'hint','That choice is already placed. Remove it to move it.');
      return note({...s,selected:value},'hint',plants[value][0]+' selected. Choose either spot.');
    }
    if (action==='place' && valid(s.slots,value)) {
      const item=s.selected;
      if (item!==null && (!valid(plants,item) || s.slots.includes(item))) return s;
      if (item===null && s.slots[value]===null) return note(s,'hint','Choose an item first.');
      return note({...s,selected:null,slots:set(s.slots,value,item)},'hint',
        item===null?'Spot cleared.':plants[item][0]+' placed. Tap the spot again to remove it.');
    }
    if (action==='check' && s.slots.every(x=>valid(plants,x))) {
      const missing = ['berries from a shrub','acorns from an oak'].filter((_,i)=>!s.slots.includes(i));
      if (missing.length) return note({...s,selected:null},'retry','Paving and gravel grow no food. Replace hard surfaces to provide '+missing.join(' and ')+'.');
      return note({...s,restored:true,selected:null},'success','As plants mature, shrubs grow berries and oaks produce acorns. Both support insects too.');
    }
  }
  if (s.stage===2 || s.stage===3) {
    const tree=s.stage===2, key=tree?'tree':'plan', list=tree?'inspected':'reviewed';
    const i=s[key];
    if (action==='look' && valid(s[list],value)) return note({...s,[key]:value});
    if (action==='inspect') return note({...s,[list]:set(s[list],i)});
    if (tree && action==='choose' && s.inspected[i] && !s.resolved[i] && valid(decisions,value)) {
      const [status,message]=outcomes[i][value];
      return note({...s,resolved:set(s.resolved,i,status==='success')},status,message);
    }
    if (!tree && action==='respond' && !s.protected && s.reviewed.every(Boolean) && value===i) {
      const [status,message]=impacts[i];
      return note({...s,protected:status==='success'},status,message);
    }
  }
  return s;
}
