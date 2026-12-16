// Higher-Order Function: funkcija grąžina kitą funkciją.
// Dependency Injection: authorizationService perduodamas iš išorės.
export function createRequireRole(authorizationService) {
  // Ši funkcija leidžia nurodyti, kokios rolės reikalaujame.
  // Closure išsaugo prieigą prie authorizationService.
  return function requireRole(roleName) {
    // Grąžiname Express middleware, kuris vykdomas gavus HTTP užklausą.
    // Closure leidžia naudoti anksčiau perduotus authorizationService ir roleName.
    return async function (req, res, next) {
      try {
        // Patikriname, ar prisijungęs vartotojas turi reikiamą rolę.
        const allowed = await authorizationService.hasRole(
          req.user.id,
          roleName,
        );

        if (!allowed) {
          return res.status(403).json({
            message: "You do not have the required role",
          });
        }

        // Jei rolė tinkama, perduodame vykdymą kitam middleware arba controlleriui.
        next();
      } catch (error) {
        next(error);
      }
    };
  };
}

// Higher-Order Function ir Dependency Injection veikia taip pat kaip createRequireRole.
export function createRequirePermission(authorizationService) {
  // Leidžia nurodyti, kokio resurso ir veiksmo leidimo reikalaujame.
  return function requirePermission(resource, action) {
    // Grąžiname Express middleware, kuris patikrins konkretų leidimą.
    // Closure išsaugo authorizationService, resource ir action.
    return async function (req, res, next) {
      try {
        const allowed = await authorizationService.hasPermission(
          req.user.id,
          resource,
          action,
        );

        if (!allowed) {
          return res.status(403).json({
            message: "You do not have the required permission",
          });
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  };
}

// Čia pakanka dviejų funkcijų, nes papildomų parametrų
// (roleName arba resource ir action) nurodyti nereikia.
export function createRequireUserRead(authorizationService) {
  // Iš karto grąžiname Express middleware.
  // Closure išsaugo authorizationService.
  return async function requireUserRead(req, res, next) {
    try {
      // Tikriname, ar prisijungęs vartotojas gali skaityti
      // vartotojo, kurio ID nurodytas URL parametre, duomenis.
      const allowed = await authorizationService.canReadUser(
        req.user.id,
        req.params.id,
      );

      if (!allowed) {
        return res.status(403).json({
          message: "You do not have permission to read this user",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
