module.exports = (sequelize, DataTypes) => {
    const PcBuild = sequelize.define('PcBuild', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        purpose: {
            type: DataTypes.STRING(30),
            allowNull: false,
            validate: { isIn: [['GAMING_KOMPETITIF', 'GAMING_AAA', 'GAMING_STREAMING', 'LAINNYA']] }
        },
        budget: {
            type: DataTypes.BIGINT,
            allowNull: false,
            validate: { min: 1 }
        },
        description: {
            type: DataTypes.STRING(500),
            allowNull: true
        }
    }, {
        tableName: 'pc_builds',
        underscored: true,
        indexes: [
            { unique: true, fields: ['user_id', 'name'] }
        ]
    });

    PcBuild.associate = (models) => {
        PcBuild.belongsTo(models.User, { foreignKey: 'user_id', onDelete: 'CASCADE' });
        PcBuild.hasMany(models.BuildItem, { foreignKey: 'build_id', as: 'items', onDelete: 'CASCADE' });
        PcBuild.hasMany(models.BuildNote, { foreignKey: 'build_id', as: 'notes', onDelete: 'CASCADE' });
    };

    return PcBuild;
};
