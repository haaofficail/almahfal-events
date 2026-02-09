const mysql = require('mysql2/promise');
require('dotenv').config({ path: '/home/ubuntu/almahfal-events/.env' });

(async () => {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  const [rows] = await conn.query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'facilities' ORDER BY ORDINAL_POSITION");
  const dbCols = rows.map(r => r.COLUMN_NAME);
  
  const schemaCols = ['id','ownerId','name','nameEn','slug','description','shortDescription','logo','coverImage','gallery','phone','whatsapp','email','website','instagram','twitter','address','city','region','latitude','longitude','commercialRegister','commercialRegisterFile','activityLicense','activityLicenseFile','taxNumber','taxCertificateFile','ownerIdNumber','ownerIdFile','legalVerificationStatus','verifiedAt','verifiedBy','rejectionReason','documentType','commercialRegisterExpiryDate','freelanceDocumentNumber','freelanceDocumentExpiryDate','isTemporarilyClosed','closureReason','categoryId','rating','totalReviews','totalBookings','isVerified','isFeatured','marketplaceEnabled','marketplaceEnabledAt','marketplaceEnabledBy','isActive','bankName','bankAccountName','bankAccountNumber','iban','swiftCode','bankVerified','workingHours','socialMedia','supportsMada','supportsVisa','supportsMastercard','supportsApplePay','supportsTabby','supportsTamara','supportsCash','supportsBankTransfer','createdAt','updatedAt'];
  
  const missing = schemaCols.filter(c => {
    return dbCols.indexOf(c) === -1;
  });
  
  console.log('DB has ' + dbCols.length + ' columns');
  console.log('Missing in DB: ' + JSON.stringify(missing));
  
  // Check case sensitivity
  const dbColsLower = dbCols.map(c => c.toLowerCase());
  const caseMismatch = schemaCols.filter(c => {
    return dbCols.indexOf(c) === -1 && dbColsLower.indexOf(c.toLowerCase()) !== -1;
  });
  console.log('Case mismatch: ' + JSON.stringify(caseMismatch));
  console.log('DB columns: ' + JSON.stringify(dbCols));
  
  await conn.end();
  process.exit(0);
})();
