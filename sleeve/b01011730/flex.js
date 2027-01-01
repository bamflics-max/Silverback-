export const buzz=(h,a,ms=28)=>{try{const g=h&&h.src&&h.src.gamepad,x=g&&g.hapticActuators&&g.hapticActuators[0];x&&x.pulse&&x.pulse(Math.min(1,a),ms)}catch(e){}};
