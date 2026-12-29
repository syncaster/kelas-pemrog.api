import bcrypt from "bcrypt";

const password = "rahasia123";

const hash = await bcrypt.hash(password, 10);
console.log(hash);
// $2b$10$N9qo8uLOickgx2ZMRZoMye...

const benar = await bcrypt.compare("rahasia123", hash);
const salah = await bcrypt.compare("tebakan", hash);
console.log(benar, salah); // true false
