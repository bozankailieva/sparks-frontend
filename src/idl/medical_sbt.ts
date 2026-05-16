export const IDL = {
  address: 'AjthD9dh7ZpXNyFu559EXtMhWqnQcGPEgVpkyTasywTe',
  version: '0.1.0',
  name: 'medical_sbt',
  instructions: [
    {
      name: 'initialize',
      accounts: [
        { name: 'adminState', isMut: true, isSigner: false },
        { name: 'admin', isMut: true, isSigner: true },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [],
    },
    {
      name: 'registerDoctor',
      accounts: [
        { name: 'adminState', isMut: false, isSigner: false },
        { name: 'doctorState', isMut: true, isSigner: false },
        { name: 'doctorWallet', isMut: false, isSigner: false },
        { name: 'admin', isMut: true, isSigner: true },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [
        { name: 'name', type: 'string' },
        { name: 'licenseNumber', type: 'string' },
        { name: 'specialty', type: 'string' },
      ],
    },
    {
      name: 'mintSbt',
      accounts: [
        { name: 'doctorState', isMut: false, isSigner: false },
        { name: 'sbtToken', isMut: true, isSigner: false },
        { name: 'patientWallet', isMut: false, isSigner: false },
        { name: 'doctor', isMut: true, isSigner: true },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [
        { name: 'diagnosisType', type: 'string' },
        { name: 'dataHash', type: 'string' },
        { name: 'expiresAt', type: 'i64' },
      ],
    },
    {
      name: 'revokeSbt',
      accounts: [
        { name: 'adminState', isMut: false, isSigner: false },
        { name: 'sbtToken', isMut: true, isSigner: false },
        { name: 'authority', isMut: false, isSigner: true },
      ],
      args: [],
    },
    {
      name: 'verifySbt',
      accounts: [
        { name: 'sbtToken', isMut: false, isSigner: false },
        { name: 'caller', isMut: false, isSigner: true },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: 'AdminState',
      type: {
        kind: 'struct',
        fields: [
          { name: 'admin', type: 'publicKey' },
          { name: 'bump', type: 'u8' },
        ],
      },
    },
    {
      name: 'DoctorState',
      type: {
        kind: 'struct',
        fields: [
          { name: 'wallet', type: 'publicKey' },
          { name: 'name', type: 'string' },
          { name: 'licenseNumber', type: 'string' },
          { name: 'specialty', type: 'string' },
          { name: 'isActive', type: 'bool' },
          { name: 'registeredAt', type: 'i64' },
          { name: 'bump', type: 'u8' },
        ],
      },
    },
    {
      name: 'SbtToken',
      type: {
        kind: 'struct',
        fields: [
          { name: 'patientWallet', type: 'publicKey' },
          { name: 'doctorWallet', type: 'publicKey' },
          { name: 'diagnosisType', type: 'string' },
          { name: 'dataHash', type: 'string' },
          { name: 'expiresAt', type: 'i64' },
          { name: 'isRevoked', type: 'bool' },
          { name: 'mintedAt', type: 'i64' },
          { name: 'bump', type: 'u8' },
        ],
      },
    },
  ],
  errors: [
    { code: 6000, name: 'NotAdmin', msg: 'Caller is not the admin' },
    { code: 6001, name: 'DoctorNotActive', msg: 'Doctor is not registered or has been deactivated' },
    { code: 6002, name: 'DoctorMismatch', msg: 'Signer does not match the registered doctor wallet' },
    { code: 6003, name: 'AlreadyRevoked', msg: 'This SBT has already been revoked' },
    { code: 6004, name: 'NotAuthorizedToRevoke', msg: 'Only the issuing doctor or the admin can revoke' },
    { code: 6005, name: 'ExpiryInPast', msg: 'expires_at must be a future Unix timestamp' },
    { code: 6006, name: 'InvalidHashLength', msg: 'data_hash must be exactly 64 hex characters' },
    { code: 6007, name: 'NameTooLong', msg: 'name exceeds 64 bytes' },
    { code: 6008, name: 'LicenseTooLong', msg: 'license_number exceeds 32 bytes' },
    { code: 6009, name: 'SpecialtyTooLong', msg: 'specialty exceeds 64 bytes' },
    { code: 6010, name: 'DiagnosisTooLong', msg: 'diagnosis_type exceeds 64 bytes' },
    { code: 6011, name: 'HashTooLong', msg: 'data_hash exceeds 64 bytes' },
  ],
} as const
