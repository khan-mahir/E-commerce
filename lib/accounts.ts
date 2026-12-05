type Customer = { id: string; name: string; email: string };
type Account = Customer & { salt: string; verifier: string };

const ACCOUNT_PREFIX = "shopmate-customer-v1:";
const CUSTOMER_SESSION_KEY = "shopmate-customer-session-v1";
const STAFF_SESSION_KEY = "shopmate-staff-demo";

export const STAFF_DEMO = {
  email: "staff@shopmate.demo",
  password: "shopmate-demo",
};

export const LOGIN_PATH = "/#/login";

export class AccountError extends Error {}

function readAccount(email: string): Account | null {
  const raw = localStorage.getItem(ACCOUNT_PREFIX + email);
  return raw === null ? null : JSON.parse(raw);
}

function profile({ id, name, email }: Account): Customer {
  return { id, name, email };
}

async function passwordVerifier(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 600_000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export function currentCustomer(): Customer | null {
  try {
    const email = sessionStorage.getItem(CUSTOMER_SESSION_KEY);
    const account = email && readAccount(email);
    return account ? profile(account) : null;
  } catch {
    return null;
  }
}

export async function openAccount(
  mode: "login" | "signup",
  emailInput: string,
  password: string,
  nameInput: string,
): Promise<{ role: "staff" } | { role: "customer"; customer: Customer }> {
  const email = emailInput.trim().toLowerCase();
  if (email === STAFF_DEMO.email) {
    if (mode === "signup") {
      throw new AccountError(
        "This email already has an account. Log in to continue.",
      );
    }
    if (password !== STAFF_DEMO.password) {
      throw new AccountError("The email or password is incorrect.");
    }
    sessionStorage.setItem(STAFF_SESSION_KEY, "true");
    sessionStorage.removeItem(CUSTOMER_SESSION_KEY);
    return { role: "staff" };
  }

  let account = readAccount(email);
  if (mode === "signup") {
    const name = nameInput.trim();
    if (!name) throw new AccountError("Enter your name.");
    if (password.length < 8) {
      throw new AccountError("Choose a password with at least 8 characters.");
    }
    if (account) {
      throw new AccountError(
        "This email already has an account. Log in to continue.",
      );
    }

    const salt = crypto.randomUUID();
    const verifier = await passwordVerifier(password, salt);
    if (readAccount(email)) {
      throw new AccountError(
        "This email already has an account. Log in to continue.",
      );
    }
    account = { id: crypto.randomUUID(), name, email, salt, verifier };
    localStorage.setItem(ACCOUNT_PREFIX + email, JSON.stringify(account));
  } else if (
    !account ||
    (await passwordVerifier(password, account.salt)) !== account.verifier
  ) {
    throw new AccountError("The email or password is incorrect.");
  }

  sessionStorage.setItem(CUSTOMER_SESSION_KEY, email);
  sessionStorage.removeItem(STAFF_SESSION_KEY);
  return { role: "customer", customer: profile(account) };
}

export function closeCustomerAccount() {
  sessionStorage.removeItem(CUSTOMER_SESSION_KEY);
}

export function hasStaffSession() {
  try {
    return sessionStorage.getItem(STAFF_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

export function closeStaffAccount() {
  sessionStorage.removeItem(STAFF_SESSION_KEY);
}
