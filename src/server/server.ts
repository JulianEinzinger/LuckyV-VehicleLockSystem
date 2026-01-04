import * as alt from 'alt-server';

function getClosestVehicle(position: alt.Vector3, radius: number): alt.Vehicle | undefined {
    let closestVehicle: alt.Vehicle | undefined = undefined;
    let closestDistance: number = radius;

    alt.Vehicle.all.forEach(vehicle => {
        const distance: number = position.distanceTo(vehicle.pos);
        if (distance < closestDistance) {
            closestDistance = distance;
            closestVehicle = vehicle;
        }
    });

    return closestVehicle;
}

function getAllPlayersInRange(position: alt.Vector3, range: number): alt.Player[] {
    const playersInRange: alt.Player[] = [];
    alt.Player.all.forEach(player => {
        if (position.distanceTo(player.pos) <= range) {
            playersInRange.push(player);
        }
    });
    return playersInRange;
}

function toggleVehicleLock(vehicle: alt.Vehicle): void {
    const locked: boolean = vehicle.getMeta('locked') === true;
    const newState: boolean = !locked;

    vehicle.setMeta('locked', newState);
    vehicle.lockState = newState ? 2 : 1; // 2 = locked, 1 = unlocked

    const playersToNotify = getAllPlayersInRange(vehicle.pos, 15);
    playersToNotify.forEach((player: alt.Player) => {
        player.emit('vehiclelocksystem:notifyLockChange', vehicle, newState);
    });
}

alt.onClient('vehiclelocksystem:toggleLock', (player: alt.Player) => {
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