export const plants = [
  ['Columbine','Early','early-columbine'],
  ['Bergamot','Mid','mid-bergamot'],
  ['Aster','Late','late-aster'],
  ['Native grass','Habitat','native-grass'],
  ['Artificial flowers','Decorative','artificial-flowers']
];

export const maintenance = [
  ['Cap the chimney immediately','retry','A cap could block swifts from entering or leaving an active nest. Consider nesting activity before work.'],
  ['Leave it indefinitely','caution','Access stays open, but the maintenance concern remains. Who can assess the risks to people and birds?'],
  ['Seek professional and wildlife advice first','success','Keep access available while experts assess safety, nesting activity and legal protections. They can plan appropriate timing around nesting. The outcome depends on their findings.']
];
export const garden = [
  ['Spray the whole garden','retry','Broad spraying can harm beneficial insects across the garden. Fewer flying insects leave swifts with less food.'],
  ['Treat damaged plants before identifying the cause','caution','A smaller area is affected, but unnecessary treatment could still harm insects and miss the cause. Investigate the damage first.'],
  ['Identify the problem and consider nonchemical options first','success','Choose the least harmful effective response. Avoiding unnecessary insecticides helps protect insects and the swifts that feed on them.']
];

const empty = () => ({slots:[null,null,null],selected:null,restored:false});
export function initial() {
  return {stage:0,view:0,seen:[false,false],maintenance:null,...empty(),garden:null,status:'',feedback:''};
}
const valid = (list,n) => Number.isInteger(n) && n>=0 && n<list.length;
const set = (list,n,value) => list.map((old,i)=>n===i?value:old);
const note = (s,status='',feedback='') => ({...s,status,feedback});
const seasonal = s => [0,1,2].every(i=>s.slots.includes(i));
export function ready(s) {
  return [true,s.seen.every(Boolean) && s.maintenance===2,
    s.restored && seasonal(s),s.garden===2,false][s.stage];
}
function decision(s,field,choices,value) {
  if (!valid(choices,value) || s[field]===2) return s;
  const [,status,message]=choices[value];
  return note({...s,[field]:value},status,message);
}
const payoff='Over the growing season, successive flowers can support insects. The swift catches them in flight.';
function move(s,stage) {
  const next=note({...s,stage,selected:null});
  if (stage===2 && s.restored) return note(next,'success',payoff);
  const field=stage===1?'maintenance':stage===3?'garden':null;
  if (!field || s[field]===null) return next;
  const [,status,message]=(stage===1?maintenance:garden)[s[field]];
  return note(next,status,message);
}
export function update(s,action,value) {
  if (action==='restart') return initial();
  if (action==='next' && ready(s)) return move(s,s.stage+1);
  if (action==='back' && s.stage>0) return move(s,s.stage-1);
  if (s.stage===1) {
    if (action==='inspect' && valid(s.seen,value)) {
      return {...s,view:value,seen:set(s.seen,value,true)};
    }
    if (action==='choose' && s.seen.every(Boolean)) {
      const next=decision(s,'maintenance',maintenance,value);
      return next===s?s:{...next,view:0};
    }
  }
  if (s.stage===2) {
    if (action==='reset') return note({...s,...empty()});
    if (s.restored) return s;
    if (action==='select' && valid(plants,value) && !s.slots.includes(value))
      return note({...s,selected:value},'hint',plants[value][0]+' selected. Choose a pot.');
    if (action==='place' && valid(s.slots,value)) {
      const i=s.selected;
      if (i===null && s.slots[value]===null) return note(s,'hint','Select a plant first.');
      if (i!==null && (!valid(plants,i) || s.slots.includes(i))) return s;
      const next={...s,slots:set(s.slots,value,i),selected:null};
      if (i===null) return note(next,'hint','Pot cleared. Choose another plant.');
      if (i===4) return note(next,'retry','Artificial flowers provide no nectar or pollen.');
      if (i===3) return note(next,'caution','Native grass offers shelter, but does not fill a flowering season here.');
      return note(next,'hint',plants[i][0]+' provides '+plants[i][1].toLowerCase()+'-season blooms.');
    }
    if (action==='check' && s.slots.every(i=>valid(plants,i))) {
      const next={...s,selected:null};
      if (seasonal(s)) return note({...next,restored:true},'success',payoff);
      const missing=[0,1,2].filter(i=>!s.slots.includes(i)).map(i=>plants[i][1].toLowerCase());
      const fake=s.slots.includes(4);
      return note(next,fake?'retry':'caution',
        (fake?'Artificial flowers provide no food. ':'')+
        (s.slots.includes(3)?'Grass provides shelter. ':'')+
        'Try flowers for the '+missing.join(' and ')+' season'+(missing.length>1?'s.':'.'));
    }
  }
  if (s.stage===3 && action==='respond') return decision(s,'garden',garden,value);
  return s;
}
