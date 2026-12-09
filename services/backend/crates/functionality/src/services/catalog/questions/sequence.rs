use serde_json::{Value, json};

use atlas_interface::response::Failure;

pub(crate) fn located(rows: &[Value], id: &str, size: u32) -> Result<Value, Failure> {
    let index = rows
        .iter()
        .position(|row| row["id"] == id)
        .ok_or_else(Failure::missing)?;
    let neighbour = |row: Option<&Value>| {
        row.map_or(
            Value::Null,
            |row| json!({ "id": row["id"], "page": page(row, size) }),
        )
    };

    Ok(json!({
        "position": rows[index]["position"],
        "total": rows[index]["total"],
        "pageSize": size,
        "previous": neighbour(index.checked_sub(1).and_then(|at| rows.get(at))),
        "next": neighbour(rows.get(index + 1))
    }))
}

fn page(row: &Value, size: u32) -> u64 {
    let position = row["position"].as_u64().unwrap_or(1).max(1);

    (position - 1) / u64::from(size) + 1
}
