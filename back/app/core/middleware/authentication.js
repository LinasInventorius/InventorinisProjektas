export function createAuthenticate(authenticationService) {
  // Grąžiname Express middleware funkciją, kuri naudoja perduotą authenticationService.
  return function authenticate(req, res, next) {
    try {
      // Iš cookies paimame autentifikavimo tokeną.
      // ?. apsaugo nuo klaidos, jei req.cookies neegzistuoja.
      const accessToken = req.cookies?.accessToken;

      // Jei tokeno nėra, grąžiname 401 ir nutraukiame middleware vykdymą.
      if (!accessToken) {
        return res.status(401).json({
          message: "Authentication required",
        });
      }

      // Patikriname, ar tokenas galioja, ir gauname su juo susietą vartotoją.
      const user = authenticationService.authenticate(accessToken);

      // Jei tokenas negalioja, neleidžiame tęsti užklausos.
      if (!user) {
        return res.status(401).json({
          message: "Invalid access token",
        });
      }
      // Išsaugome autentifikuotą vartotoją req objekte,
      // kad kiti middleware ir controlleriai galėtų jį pasiekti.
      req.user = user;

      // Perduodame užklausos vykdymą kitam middleware arba controlleriui.
      next();
    } catch (error) {
      console.error("AUTHENTICATION MIDDLEWARE ERROR:", error);
      next(error);
    }
  };
}
