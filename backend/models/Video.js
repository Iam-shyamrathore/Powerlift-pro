module.exports = (sequelize, DataTypes) => {
  const Video = sequelize.define('Video', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    liftId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'lifts',
        key: 'id'
      }
    },
    filename: {
      type: DataTypes.STRING,
      allowNull: false
    },
    originalName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    mimeType: {
      type: DataTypes.STRING,
      allowNull: false
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verificationNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'videos',
    timestamps: true,
    indexes: [
      {
        fields: ['liftId']
      },
      {
        fields: ['verified']
      }
    ]
  });

  return Video;
};