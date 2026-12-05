#[cfg(test)]
pub(crate) use curriculum::assign;

pub(in crate::features::catalog) mod curriculum;
pub(crate) mod lessons;
pub(crate) mod writing;
