module.exports = (io, socket) => {
    socket.on("join_table_updates", (restaurantId) => {
        socket.join(`restaurant_${restaurantId}`);
        console.log(`Socket ${socket.id} joined updates for restaurant ${restaurantId}`);
    });

    socket.on("leave_table_updates", (restaurantId) => {
        socket.leave(`restaurant_${restaurantId}`);
    });
};
