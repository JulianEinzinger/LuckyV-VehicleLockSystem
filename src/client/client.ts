import * as alt from 'alt-client';
import * as native from 'natives'

alt.on("keydown", (key: alt.KeyCode) => {
    if(key === alt.KeyCode.L) {
        alt.emitServer("vehiclelocksystem:toggleLock");
    }
});

alt.onServer("vehiclelocksystem:notifyLockChange", (vehicle: alt.Vehicle, isLocked: boolean) => {
    vehicleDoubleFlash(vehicle);
    playLockSound(vehicle, isLocked);
});


/**
 * plays a lock sound at the vehicle depending on it getting unlocked or locked
 * @param isLocked True if the vehicle is getting locked
 */
function playLockSound(vehicle: alt.Vehicle, isLocked: boolean): void {
    if(!vehicle || !vehicle.valid) return;

    const soundFileName: string = isLocked ? "assets/audio/car_lock.ogg" : "assets/audio/car_unlock.ogg";
    const pos: alt.Vector3 = vehicle.pos;

    const output = new alt.AudioOutputWorld(pos);
        const audio: alt.Audio = new alt.Audio(soundFileName);
        audio.volume = 1.0;
        audio.addOutput(output);
        audio.play();
    
        audio.on("error", () => {
            audio.destroy();
            output.destroy();
        });
}

/**
 * flashes vehicle lights twice.
 */
function vehicleDoubleFlash(vehicle: alt.Vehicle): void {
    if(!vehicle || !vehicle.valid) return;

    vehicleLightFlash(vehicle, 150);

    alt.setTimeout(() => {
        vehicleLightFlash(vehicle, 150);
    }, 300);
}

/**
 * flashes vehicle lights once.
 * @param duration between lights on and off
 */
function vehicleLightFlash(vehicle: alt.Vehicle, duration: number = 150): void {
    if (!vehicle || !vehicle.valid) return;

    native.setVehicleLights(vehicle, 2);

    alt.setTimeout(() => {
        native.setVehicleLights(vehicle, 0);
    }, duration)
}