module.exports = (sequelize, DataTypes) => {
    const BuildItem = sequelize.define('BuildItem', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        build_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        component_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        // Disalin dari kategori komponen, supaya satu kategori hanya satu per konfigurasi
        category: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
            validate: { min: 1, max: 4 }
        }
    }, {
        tableName: 'build_items',
        underscored: true,
        indexes: [
            { unique: true, fields: ['build_id', 'category'] }
        ]
    });

    BuildItem.associate = (models) => {
        BuildItem.belongsTo(models.PcBuild, { foreignKey: 'build_id', onDelete: 'CASCADE' });
        BuildItem.belongsTo(models.Component, { foreignKey: 'component_id', as: 'component', onDelete: 'RESTRICT' });
    };

    return BuildItem;
};
