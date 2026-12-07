export const SKILLS = ['Teaching', 'Science', 'Art', 'IT', 'Logistics', 'Maintenance'];
export const MATERIALS = ['Science kit', 'Books', 'Paint kit', 'Computer kit', 'Sports kit', 'Tools'];
export const LANGUAGES = ['Kannada', 'English', 'Either'];
export const CATEGORIES = ['Learning', 'Materials', 'Facilities', 'Safety / specialist'];
export const STATES = {open:'Open', assigned:'Assigned', followup:'Awaiting school check', resolved:'School confirmed'};
export function indiaDay(now = new Date()) {
  return new Date(+now + 19800000).toISOString().slice(0, 10);
}
export function matchReasons(request, team) {
  const plan = request.plan;
  const reasons = [];
  if (request.state !== 'open') reasons.push('Already in progress or closed');
  if (request.category === 'Safety / specialist') reasons.push('Specialist referral');
  if (request.promise !== 'No') reasons.push('Check existing support');
  if (!plan) return [...reasons, 'Coordinator review needed'];
  if (team.date < plan.from || team.date > plan.until) reasons.push('Date outside school availability');
  if (team.people < plan.people) reasons.push('More people required');
  if (team.km < plan.km) reasons.push('Beyond travel limit');
  if (plan.language !== 'Either' && !team.languages.includes(plan.language)) reasons.push('Language mismatch');
  for (const skill of plan.skills) if (!team.skills.includes(skill)) reasons.push('Skill needed: ' + skill);
  for (const item of plan.materials) if (!team.materials.includes(item)) reasons.push('Bring ' + item);
  return reasons;
}
export function byPriority(a,b) {
  const levels = ['Routine','Soon','Urgent'];
  return levels.indexOf(b.urgency)-levels.indexOf(a.urgency) || a.created.localeCompare(b.created) || a.id.localeCompare(b.id);
}
export function sameSchool(a,b) {
  if(a.udise && b.udise) return a.udise === b.udise;
  const key = r => (r.school+' '+r.district).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  return key(a) === key(b);
}
