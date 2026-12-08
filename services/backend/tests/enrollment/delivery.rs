use super::validate;

#[test]
fn sender_requires_a_mailbox_and_an_exact_https_origin() {
    assert_eq!(
        validate("Atlas@Example.Org", "https://estudos.example.org"),
        Some((
            "atlas@example.org".into(),
            "https://estudos.example.org".into()
        )),
    );
    assert!(validate("", "https://estudos.example.org").is_none());
    assert!(validate("atlas@example.org", "").is_none());
    assert!(validate("atlas@example.org", "http://estudos.example.org").is_none());
    assert!(
        validate("atlas@example.org", "https://estudos.example.org/entrar").is_none()
    );
    assert!(
        validate("atlas@example.org", "https://estudos.example.org/?q=a").is_none()
    );
}
