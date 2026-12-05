pub(crate) fn random(size: usize) -> String {
    let mut bytes = vec![0; size];
    getrandom::fill(&mut bytes).expect("secure entropy");

    hex::encode(bytes)
}
