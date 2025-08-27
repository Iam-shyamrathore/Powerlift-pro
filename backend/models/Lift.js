module.exports = (sequelize, DataTypes) => {
  const Lift = sequelize.define('Lift', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    liftType: {
      type: DataTypes.ENUM('squat', 'bench', 'deadlift'),
      allowNull: false
    },
    weight: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      validate: {
        min: 0,
        max: 1000
      }
    },
    reps: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 100
      }
    },
    bodyWeightAtTime: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false
    },
    weightCategory: {
      type: DataTypes.ENUM('59', '66', '74', '83', '93', '105', '120', '120+'),
      allowNull: false
    },
    competitionDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    meetName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'lifts',
    timestamps: true,
    indexes: [
      {
        fields: ['userId']
      },
      {
        fields: ['liftType']
      },
      {
        fields: ['weightCategory']
      },
      {
        fields: ['verified']
      },
      {
        fields: ['weight']
      },
      {
        fields: ['liftType', 'weightCategory', 'weight']
      }
    ]
  });

  return Lift;
};