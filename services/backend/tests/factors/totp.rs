use super::timestep;

#[test]
fn verifies_the_rfc_6238_sha1_vector_truncated_to_six_digits() {
    let secret = b"12345678901234567890";

    assert_eq!(timestep(secret, "287082", 59).unwrap(), 1);
    assert_eq!(timestep(secret, "287082", 60).unwrap(), 1);
    assert!(timestep(secret, "287082", 90).is_err());
    assert!(timestep(secret, "28708", 59).is_err());
}
