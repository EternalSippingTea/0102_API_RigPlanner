module.exports = (sequelize, DataTypes) => {
    const WishlistItem = sequelize.define('WishlistItem', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        component_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        target_price: {
            type: DataTypes.BIGINT,
            allowNull: false,
            validate: { min: 1 }
        },
        priority: {
            type: DataTypes.STRING(10),
            allowNull: false,
            validate: { isIn: [['TINGGI', 'SEDANG', 'RENDAH']] }
        },
        notes: {
            type: DataTypes.STRING(500),
            allowNull: true
        }
    }, {
        tableName: 'wishlist_items',
        underscored: true,
        indexes: [
            { unique: true, fields: ['user_id', 'component_id'] }
        ]
    });

    WishlistItem.associate = (models) => {
        WishlistItem.belongsTo(models.User, { foreignKey: 'user_id', onDelete: 'CASCADE' });
        WishlistItem.belongsTo(models.Component, { foreignKey: 'component_id', as: 'component', onDelete: 'RESTRICT' });
    };

    return WishlistItem;
};
