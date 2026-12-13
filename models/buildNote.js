module.exports = (sequelize, DataTypes) => {
    const BuildNote = sequelize.define('BuildNote', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        build_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        title: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        content: {
            type: DataTypes.STRING(1000),
            allowNull: true
        },
        priority: {
            type: DataTypes.STRING(10),
            allowNull: false,
            validate: { isIn: [['TINGGI', 'SEDANG', 'RENDAH']] }
        },
        is_done: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }, {
        tableName: 'build_notes',
        underscored: true
    });

    BuildNote.associate = (models) => {
        BuildNote.belongsTo(models.PcBuild, { foreignKey: 'build_id', as: 'build', onDelete: 'CASCADE' });
    };

    return BuildNote;
};
