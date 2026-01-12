// ========================================================================
// DW ART STUDIO - AUTH FORMS (LOGIN & CADASTRO)
// ------------------------------------------------------------------------
// - Validação básica dos formulários de login e cadastro
// - Mensagens de erro customizadas em elementos .form-message
// - Preparado para integração futura com API (placeholders)
// ========================================================================

(function () {
  // Utilidades de validação ----------------------------------------------

  function isValidEmail(value) {
    if (!value) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  // Validação CPF/CNPJ bem simples (contagem de dígitos) – backend fará validação forte
  function isValidCpfCnpj(value) {
    if (!value) return false;
    const digits = value.replace(/\D/g, "");
    return digits.length === 11 || digits.length === 14;
  }

  function showError(span, message) {
    if (!span) return;
    span.textContent = message;
    span.hidden = false;
  }

  function clearError(span) {
    if (!span) return;
    span.textContent = "";
    span.hidden = true;
  }

  // ---------------------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------------------

  const loginForm = document.querySelector("[data-login-form]");
  if (loginForm) {
    const identifierInput = loginForm.querySelector("[data-login-identifier]");
    const passwordInput = loginForm.querySelector("[data-login-password]");
    const errorIdentifier = loginForm.querySelector("[data-error-identifier]");
    const errorPassword = loginForm.querySelector("[data-error-password]");
    const errorGlobal = loginForm.querySelector("[data-error-global]");
    const magicLinkButton = loginForm.querySelector("[data-login-magic-link]");

    function validateLogin() {
      let isValid = true;
      clearError(errorIdentifier);
      clearError(errorPassword);
      clearError(errorGlobal);

      const identifier = identifierInput.value.trim();
      const password = passwordInput.value.trim();

      if (!identifier) {
        showError(errorIdentifier, "Informe seu e-mail, CPF ou CNPJ.");
        isValid = false;
      } else if (!isValidEmail(identifier) && !isValidCpfCnpj(identifier)) {
        showError(
          errorIdentifier,
          "Use um e-mail válido ou um CPF/CNPJ com quantidade de dígitos correta."
        );
        isValid = false;
      }

      if (!password) {
        showError(errorPassword, "Digite sua senha para continuar.");
        isValid = false;
      } else if (password.length < 6) {
        showError(errorPassword, "A senha deve ter pelo menos 6 caracteres.");
        isValid = false;
      }

      return isValid;
    }

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateLogin()) return;

      // Placeholder de integração com backend
      console.log("Dados de login prontos para envio:", {
        identifier: identifierInput.value.trim(),
        password: passwordInput.value.trim()
      });

      // Aqui você pode chamar fetch/axios para API de autenticação
      alert("Login de front-end validado. Integração com backend será adicionada.");
    });

    // Limpa erros ao digitar
    identifierInput.addEventListener("input", function () {
      clearError(errorIdentifier);
      clearError(errorGlobal);
    });

    passwordInput.addEventListener("input", function () {
      clearError(errorPassword);
      clearError(errorGlobal);
    });

    // Entrar sem senha (magic link / OTP futura integração)
    if (magicLinkButton) {
      magicLinkButton.addEventListener("click", function () {
        clearError(errorGlobal);

        const identifier = identifierInput.value.trim();
        if (!identifier || (!isValidEmail(identifier) && !isValidCpfCnpj(identifier))) {
          showError(
            errorIdentifier,
            "Para entrar sem senha, informe um e-mail ou CPF/CNPJ válido."
          );
          return;
        }

        console.log("Solicitação de login sem senha para:", identifier);
        alert(
          "Em breve você poderá receber um link mágico ou código para entrar sem senha. Esta ação será integrada ao backend."
        );
      });
    }
  }

  // ---------------------------------------------------------------------
  // CADASTRO
  // ---------------------------------------------------------------------

  const signupForm = document.querySelector("[data-signup-form]");
  if (signupForm) {
    const nameInput = signupForm.querySelector("[data-signup-name]");
    const emailInput = signupForm.querySelector("[data-signup-email]");
    const phoneInput = signupForm.querySelector("[data-signup-phone]");
    const documentInput = signupForm.querySelector("[data-signup-document]");
    const passwordInput = signupForm.querySelector("[data-signup-password]");
    const passwordConfirmInput = signupForm.querySelector(
      "[data-signup-password-confirm]"
    );
    const termsCheckbox = signupForm.querySelector("[data-signup-terms]");
    const newsCheckbox = signupForm.querySelector("[data-signup-news]");

    const errorName = signupForm.querySelector("[data-error-name]");
    const errorEmail = signupForm.querySelector("[data-error-email]");
    const errorDocument = signupForm.querySelector("[data-error-document]");
    const errorPassword = signupForm.querySelector("[data-error-password]");
    const errorPasswordConfirm = signupForm.querySelector(
      "[data-error-password-confirm]"
    );
    const errorTerms = signupForm.querySelector("[data-error-terms]");
    const errorGlobal = signupForm.querySelector("[data-error-global]");

    function validateSignup() {
      let isValid = true;

      [
        errorName,
        errorEmail,
        errorDocument,
        errorPassword,
        errorPasswordConfirm,
        errorTerms,
        errorGlobal
      ].forEach(clearError);

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const documentVal = documentInput.value.trim();
      const password = passwordInput.value.trim();
      const passwordConfirm = passwordConfirmInput.value.trim();
      const termsChecked = termsCheckbox.checked;

      if (!name) {
        showError(errorName, "Informe seu nome completo.");
        isValid = false;
      }

      if (!email) {
        showError(errorEmail, "Informe um e-mail para sua conta.");
        isValid = false;
      } else if (!isValidEmail(email)) {
        showError(errorEmail, "Use um e-mail válido, por exemplo: nome@dominio.com.");
        isValid = false;
      }

      if (!documentVal) {
        showError(errorDocument, "Informe seu CPF ou CNPJ.");
        isValid = false;
      } else if (!isValidCpfCnpj(documentVal)) {
        showError(
          errorDocument,
          "Verifique o CPF/CNPJ: quantidade de dígitos inválida."
        );
        isValid = false;
      }

      if (!password) {
        showError(errorPassword, "Crie uma senha para acessar sua conta.");
        isValid = false;
      } else if (password.length < 8) {
        showError(errorPassword, "A senha deve ter pelo menos 8 caracteres.");
        isValid = false;
      }

      if (!passwordConfirm) {
        showError(
          errorPasswordConfirm,
          "Repita a senha para confirmarmos que está correta."
        );
        isValid = false;
      } else if (passwordConfirm !== password) {
        showError(errorPasswordConfirm, "As senhas precisam ser iguais.");
        isValid = false;
      }

      if (!termsChecked) {
        showError(
          errorTerms,
          "Você precisa aceitar os termos de uso para criar sua conta."
        );
        isValid = false;
      }

      return isValid;
    }

    signupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateSignup()) return;

      const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        document: documentInput.value.trim(),
        password: passwordInput.value.trim(),
        acceptNews: newsCheckbox.checked
      };

      console.log("Dados de cadastro prontos para envio:", payload);
      alert(
        "Cadastro validado no front-end. Integração com API de backend será adicionada em seguida."
      );
    });

    // Limpa erros ao digitar
    [nameInput, emailInput, documentInput, passwordInput, passwordConfirmInput].forEach(
      (input) => {
        if (!input) return;
        input.addEventListener("input", function () {
          clearError(errorGlobal);
          switch (input) {
            case nameInput:
              clearError(errorName);
              break;
            case emailInput:
              clearError(errorEmail);
              break;
            case documentInput:
              clearError(errorDocument);
              break;
            case passwordInput:
              clearError(errorPassword);
              break;
            case passwordConfirmInput:
              clearError(errorPasswordConfirm);
              break;
          }
        });
      }
    );

    if (termsCheckbox) {
      termsCheckbox.addEventListener("change", function () {
        clearError(errorTerms);
        clearError(errorGlobal);
      });
    }
  }
})();
