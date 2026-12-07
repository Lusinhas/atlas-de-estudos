use super::permits;

#[test]
fn editors_and_administrators_count_as_staff() {
    assert!(permits("admin", false));
    assert!(permits("editor", false));
}

#[test]
fn students_and_unknown_roles_never_count_as_staff() {
    for role in ["student", "", "Admin", "owner"] {
        assert!(!permits(role, false), "{role}");
        assert!(!permits(role, true), "{role}");
    }
}

#[test]
fn account_management_stays_with_administrators() {
    assert!(permits("admin", true));
    assert!(!permits("editor", true));
}
