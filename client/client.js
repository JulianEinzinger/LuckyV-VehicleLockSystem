import * as alt from "alt";
import * as native from "natives";


alt.on("keydown", (key) => {
    if (key === 76) { // L key
        alt.log("L key pressed, attempting to toggle vehicle lock.");
        alt.emitServer('vehiclelocksystem:toggleLock');
    }
});

alt.onServer('vehiclelocksystem:notifyLockChange', (vehicle, isLocked) => {
    vehicleDoubleFlash(vehicle);
    playLockSoundAtVehicle(vehicle, isLocked);
});


/**
* Plays a lock or unlock sound at the vehicle's position.
* @param {alt.Vehicle} vehicle - The vehicle to play the sound at.
* @param {boolean} isLocked - True if the vehicle is being locked, false if unlocking.
*/
function playLockSoundAtVehicle(vehicle, isLocked) {
    if (!vehicle || !vehicle.valid) return;

    const fileName = isLocked ? "client/sounds/car_lock.ogg" : "client/sounds/car_unlock.ogg";
    const pos = vehicle.pos;

    const output = new alt.AudioOutputWorld(pos);
    const audio = new alt.Audio(fileName);
    audio.volume = 1.0;
    audio.addOutput(output);
    audio.play();

    audio.on('ended', () => {
        audio.stop();
        audio.destroy();
        output.destroy();
    });
}


/**
 * Causes the vehicle lights to blink twice.
 * @param {alt.vehicle} vehicle 
 */
function vehicleDoubleFlash(vehicle) {
    if (!vehicle || !vehicle.valid) return;

    vehicleLightFlash(vehicle, 150);

    alt.setTimeout(() => {
        vehicleLightFlash(vehicle, 150);
    }, 320);
}


function vehicleLightFlash(vehicle, duration = 180) {
    if (!vehicle || !vehicle.valid) return;

    // Normales Lichtverhalten sichern
    native.setVehicleLights(vehicle.scriptID, 2);

    alt.setTimeout(() => {
        native.setVehicleLights(vehicle.scriptID, 0);
    }, duration);
}