import * as alt from 'alt';

function getClosestVehicle(position, radius) {
    let closestVehicle = null;
    let closestDistance = radius;

    alt.Vehicle.all.forEach(vehicle => {
        const distance = position.distanceTo(vehicle.pos);
        if (distance < closestDistance) {
            closestDistance = distance;
            closestVehicle = vehicle;
        }
    });

    return closestVehicle;
}

function getAllPlayersInRange(position, range) {
    const playersInRange = [];
    alt.Player.all.forEach(player => {
        if (position.distanceTo(player.pos) <= range) {
            playersInRange.push(player);
        }
    });
    return playersInRange;
}

function toggleVehicleLock(vehicle) {
    const locked = vehicle.getMeta('locked') === true;
    const newState = !locked;

    vehicle.setMeta('locked', newState);
    vehicle.lockState = newState ? 2 : 1; // 2 = locked, 1 = unlocked

    const playersToNotify = getAllPlayersInRange(vehicle.pos, 15);
    playersToNotify.forEach(player => {
        player.emit('vehiclelocksystem:notifyLockChange', vehicle, newState);
    });
}

alt.onClient('vehiclelocksystem:toggleLock', (player) => {
    alt.log("Received toggle lock request from player " + player.name);
    const vehicle = getClosestVehicle(player.pos, 5);
    if (!vehicle) return;
    alt.log("Closest vehicle found: " + vehicle.id);

    const vehicleDbId = vehicle.getMeta("dbId");
    if (!vehicleDbId) return;
    alt.log("Checking if player has key for vehicle DB ID: " + vehicleDbId);

    player.emit('vehiclelocksystem:checkKey', vehicleDbId);
});

alt.onClient('vehiclelocksystem:keyCheckResponse', (player, vehicleDbId, hasKey) => {
    alt.log("Received key check response for vehicle DB ID: " + vehicleDbId + ", hasKey: " + hasKey);
    const vehicle = getClosestVehicle(player.pos, 5);
    if (!vehicle) return;
    
    if (hasKey) {
        alt.log("Player has key for vehicle DB ID: " + vehicleDbId + ", toggling lock.");
        toggleVehicleLock(vehicle);
    } else alt.log("Player does not have key for vehicle DB ID: " + vehicleDbId);
});