import 'dotenv/config';
import app from './app.js';
import { PORT_PAR_DEFAUT } from './constantes.js';

const PORT = process.env.PORT || PORT_PAR_DEFAUT;
app.listen(PORT, () => console.log(`API Flow : http://localhost:${PORT}`));
