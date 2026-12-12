use serde_json::{Value, json};

pub(crate) fn view(
    mut policy: Value,
    user: Option<&Value>,
    level: &str,
    methods: &[&str],
) -> Value {
    policy["authenticated"] = json!(level == "full");
    policy["pendingMfa"] = json!(level == "pending");
    policy["methods"] = json!(methods);

    if let Some(user) = user.filter(|_| level == "full") {
        policy["role"] = user["role"].clone();
        policy["id"] = user["id"].clone();
        policy["email"] = user["email"].clone();
        policy["username"] = user["username"].clone();
    }

    policy
}
