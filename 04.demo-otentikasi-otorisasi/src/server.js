import { buatApp } from "./app.js";

const PORT = process.env.PORT || 3000;
const app = await buatApp();
app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
