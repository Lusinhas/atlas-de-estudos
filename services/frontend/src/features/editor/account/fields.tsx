export function PasswordFields() {
  return (
    <div className="accountPasswords">
      <label className="field">
        <span>Senha atual</span>
        <input
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <label className="field">
        <span>Nova senha</span>
        <input
          name="newPassword"
          type="password"
          autoComplete="new-password"
          aria-describedby="account-length"
          minLength={12}
          required
        />
      </label>
      <small id="account-length">Use pelo menos 12 caracteres na nova senha.</small>
    </div>
  );
}
