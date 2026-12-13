module.exports = (sequelize, DataTypes) => {
    const Component = sequelize.define('Component', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        category: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        // null = komponen bawaan, terisi = komponen kustom milik user tersebut
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        name: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        brand: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        price: {
            type: DataTypes.BIGINT,
            allowNull: false,
            validate: { min: 1 }
        },
        specs: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        is_custom: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }, {
        tableName: 'components',
        underscored: true,
        indexes: [
            { unique: true, fields: ['user_id', 'name', 'brand'] }
        ]
    });

    Component.associate = (models) => {
        Component.belongsTo(models.User, { foreignKey: 'user_id', onDelete: 'CASCADE' });
        Component.hasMany(models.BuildItem, { foreignKey: 'component_id', onDelete: 'RESTRICT' });
        Component.hasMany(models.WishlistItem, { foreignKey: 'component_id', onDelete: 'RESTRICT' });
    };

    return Component;
};
