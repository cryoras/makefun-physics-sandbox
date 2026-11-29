// Workshop scale: 40 px = 1 m; Matter mass unit = 1 kg; velocities are px per 1/60 s.
// Impact force estimates momentum transfer over one fixed 1/60 s contact interval.
export function resetTelemetry(s){s.telemetry={energy:0,peakForce:0,shards:0,blasts:0};s.explosions=[];}
export function recordImpact(s,a,b,speed){const mass=a.isStatic?b.mass:b.isStatic?a.mass:a.mass*b.mass/(a.mass+b.mass);s.telemetry.peakForce=Math.max(s.telemetry.peakForce,mass*speed*60/40*60);}
export function updateTelemetry(s){s.telemetry.energy=s.bodies.reduce((sum,b)=>b.isStatic?sum:sum+.5*b.mass*(b.velocity.x**2+b.velocity.y**2)*(60/40)**2+.5*b.inertia*b.angularVelocity**2*60**2/40**2,0);s.telemetry.shards=s.broken.size;}
