// Test password verification
const bcrypt = require('bcryptjs');

async function testPassword() {
  const password = 'admin123';
  const hash = '$2b$10$rOgJkSWr6/UFMK0z/QJb8ONQHNv1iXeEdDm1Hf0FtBjWl2t9EqPK2';
  
  console.log('Testing password verification...');
  console.log('Password:', password);
  console.log('Hash:', hash);
  
  try {
    const isValid = await bcrypt.compare(password, hash);
    console.log('Password valid:', isValid);
    
    if (!isValid) {
      // Generate a new hash for admin123
      console.log('Generating new hash for admin123...');
      const newHash = await bcrypt.hash('admin123', 10);
      console.log('New hash:', newHash);
      
      // Test the new hash
      const newIsValid = await bcrypt.compare('admin123', newHash);
      console.log('New hash valid:', newIsValid);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testPassword();