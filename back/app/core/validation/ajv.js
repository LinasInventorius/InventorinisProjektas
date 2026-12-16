
import Ajv from "ajv";
import ajvErrors from "ajv-errors";
import addFormats from "ajv-formats";

import { registerStrongPassword } from "./strong-password.js";

const ajv = new Ajv({
  // Surenka visas validacijos klaidas, o ne sustoja ties pirmąja.
  allErrors: true,

  // Leidžia palyginti skirtingų laukų reikšmes naudojant $data.
  // Pvz., repeatPassword turi sutapti su password.
  $data: true,
});

// Prideda papildomus formatus, pvz., "email", "date", "uri".
addFormats(ajv);

// Leidžia aprašyti savo validacijos klaidų pranešimus per errorMessage.
ajvErrors(ajv);

// Užregistruoja mūsų sukurtą strongPassword validacijos taisyklę.
registerStrongPassword(ajv);

export default ajv;
