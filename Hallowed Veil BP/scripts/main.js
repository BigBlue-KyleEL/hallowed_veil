// import { Player, world } from "@minecraft/server";

// // Basic Hello World and Block Break Message Script ========================================================

// world.afterEvents.worldLoad.subscribe(() => {
//     world.sendMessage("Hello World, it is I!, Om'EL!");
// });

// world.afterEvents.playerBreakBlock.subscribe((data) => {
//     world.sendMessage("Him: \"hmmm\" insteresting. Welcome " + data.player.name);
//     const {x, y, z} = data.player.location;
//     world.sendMessage(`Him: Would you mind stepping away from ${x}, ${y}, ${z}? Thanks!`);
// });


// // Kills Tracking Script ========================================================

// const trackKillsfor = [
//     "minecraft:cow",
//     "minecraft:zombie",
//     "minecraft:skeleton",
//     "minecraft:creeper",
//     "minecraft:spider",
//     "minecraft:enderman",
//     "minecraft:husk",
//     "minecraft:witch",
//     "minecraft:donkey"
// ]

// function createScoreboardIfNotExists(objectiveId, displayName) {
//     let objective = world.scoreboard.getObjective(objectiveId);
//     if (objective === undefined) {
//         return world.scoreboard.addObjective(objectiveId, displayName);
//     }
//     return objective;
// }

// world.afterEvents.entityDie.subscribe((data) => {
//     const deadEntity = data.deadEntity;
//     const damagingEntity = data.damageSource.damagingEntity;

//     world.sendMessage("Him: \"Wow, " + damagingEntity + ", you just killed " + deadEntity.typeId + "!\"");

//     if (!trackKillsfor.includes(deadEntity.typeId)) return;
//     if (damagingEntity?.typeId != "minecraft:player") return;

//     const objective = createScoreboardIfNotExists("kills", "Deaths");
//     objective.addScore(damagingEntity, 1);
// })


// BETA Script ========================================================


// Home Teleportation System
import { system, world, ItemStack } from "@minecraft/server";

function getHome(player) {
    return player.getDynamicProperty("mb:home");
}

function setHome(player) {
    player.setDynamicProperty("mb:home", player.location);
}


world.beforeEvents.chatSend.subscribe((data) => {

    // // For Debugging
    // // Also can be used for making Om'EL speak
    // world.sendMessage("Him: " + data.message);
    // data.cancel = true;

    const sender = data.sender;
    const message = data.message;

    if (message == ".home") {
        data.cancel = true;
        system.run(() => {
            world.sendMessage("§oHim: Teleporting you to your home location...");
            const homeLocation = getHome(sender);
            if (homeLocation === undefined) {
                sender.sendMessage("§cHim: You have not set a home location yet. Use .sethome to set your home location.");
            } else {
                sender.teleport(homeLocation);
                sender.sendMessage("§aHim: You're back.");
            }
        })
    } else if (message == ".sethome") {
        data.cancel = true;
        setHome(sender);
        sender.sendMessage("§aHim: Home location set to your current position.");
    }

});


//The Veilbreaker's Awakening Axe Script ========================================================
const VAA_ID = "hel:velnorkai_da_hallowed_vesh";

world.afterEvents.itemUse.subscribe((event) => {
    const item = event.itemStack;
    const player = event.source;

    if (item.typeId == VAA_ID) {
        world.sendMessage("§oHim: You feel a surge of power as you wield the Veilbreaker's Awakening Axe!");
        // Additional effects or abilities can be implemented here
        let ticks = 0;
        const duration = 100; // Duration in ticks (5 seconds)
        const updateRate = 5; // Update every 5 ticks

        const interval = system.runInterval(() => {
            ticks += updateRate;

            const loc = player.location;
            const baseX = Math.floor(loc.x);
            const baseY = Math.floor(loc.y);
            const baseZ = Math.floor(loc.z);

            //Triangle Offsets Around the Player
            const offsets = [
                { x: 2, z: 0 },
                { x: -1, z: 2 },
                { x: -1, z: -2 }
            ];

            //Place Light Blocks in a Triangular Pattern
            offsets.forEach(({x: dx, z: dz}) => {
                const block = player.dimension.getBlock({x: baseX + dx, y: baseY, z: baseZ + dz});
                block.setType("minecraft:light_block");
                
                const perm = block.permutation.withState("block_light_level", 15);
                block.setPermutation(perm);
                
            });

            //Stop After Duration
            if (ticks >= duration){
                system.clearRun(interval);

                // Clean up
                offsets.forEach(({x: dx, z: dz}) => {
                    const block = player.dimension.getBlock({x: baseX + dx, y: baseY, z: baseZ + dz});
                    block.setType("minecraft:air");
                });
            }
        }, updateRate);

    
    }
})