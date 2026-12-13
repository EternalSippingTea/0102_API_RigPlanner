module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true
        },
        password_hash: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        role: {
            type: DataTypes.STRING(10),
            allowNull: false,
            defaultValue: 'USER',
            validate: { isIn: [['USER']] }
        },
        // Kosong (null) setelah logout
        refresh_token_hash: {
            type: DataTypes.STRING(255),
            allowNull: true
        }
    }, {
        tableName: 'users',
        underscored: true
    });

    User.associate = (models) => {
        User.hasMany(models.Component, { foreignKey: 'user_id', onDelete: 'CASCADE' });
        User.hasMany(models.PcBuild, { foreignKey: 'user_id', onDelete: 'CASCADE' });
        User.hasMany(models.WishlistItem, { foreignKey: 'user_id', onDelete: 'CASCADE' });
    };

    return User;
};
