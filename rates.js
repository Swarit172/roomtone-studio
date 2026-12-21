export const rooms = ['The Lounge','The Desk']
export const plans = [
 ['2 cameras',999,'Two cameras, two microphones and studio lighting.'],
 ['3 cameras',1499,'Three cameras, two microphones and studio lighting.']
]
export const uses = ['Podcast','Conversation','Meeting']
export const money=n=>'₹'+n.toLocaleString('en-IN')
export const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
export const studioContact={demo:true,location:'Sector 62, Noida',email:'roomtone@example.com',phone:'+91 98XXX XX412'}
