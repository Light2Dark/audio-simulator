from dataclasses import dataclass, field
from typing import Literal

type Mode = Literal["off", "anc", "aware"]


@dataclass(frozen=True)
class Profile:
    name: str
    measurement: str | None = None
    isolation: dict[Mode, str] = field(default_factory=dict)
    source: str = "rtings"
    bridge: str | None = None
    unverified_isolation: bool = False


PROFILES = {
    "max": Profile(
        "AirPods Max",
        "Apple AirPods Max",
        {
            "off": "Apple_AirPodsMAX_(DCC_NNRN_2_ANC_1)_ANCOFF_Measurement1.mat",
            "anc": "Apple_AirPodsMAX_(DCC_NNRN_2_ANC_1)_ANCON_Measurement1.mat",
            "aware": "Apple_AirPodsMAX_(DCC_NNRN_2_ANC_1)_Transp_Measurement1.mat",
        },
    ),
    "bose": Profile(
        "Bose 700",
        "Bose Noise Cancelling Headphones 700",
        {
            "off": "Bose700_(DCC_NNRN_2_ANC_1)_ANCOFF_Measurement1.mat",
            "anc": "Bose700_(DCC_NNRN_2_ANC_1)_ANCON_Measurement1.mat",
        },
    ),
    "qc": Profile("Bose QC45", "Bose QuietComfort 45"),
    "ultra": Profile("Bose QC Ultra", "Bose QuietComfort Ultra Headphones"),
    "m4": Profile("Momentum 4", "Sennheiser Momentum 4 Wireless"),
    "pro": Profile("AirPods Pro 2", "Apple AirPods Pro2"),
    "xm5": Profile("Sony WH-1000XM5", "Sony WH-1000XM5"),
    "xm6": Profile("Sony WH-1000XM6", "Sony WH-1000XM6", source="Super Review", bridge="xm5"),
    "pro1": Profile(
        "AirPods Pro (1st gen)",
        isolation={
            "off": "Apple_AirPods_Pro_(DIC_NNRN_ANC)_ANCOFF_Measurement1.mat",
            "anc": "Apple_AirPods_Pro_(DIC_NNRN_ANC)_ANCON_Measurement1.mat",
            "aware": "Apple_AirPods_Pro_(DIC_NNRN_ANC)_TransparencyMode_Measurement1.mat",
        },
    ),
    "xm3": Profile(
        "Sony WH-1000XM3",
        isolation={
            "off": "Sony_WH-1000X_M3_(DCC_47R0_2_ANC_1)_ANCOFF_Measurement1.mat",
            "anc": "Sony_WH-1000X_M3_(DCC_47R0_2_ANC_1)_ANCON_Measurement1.mat",
        },
    ),
    "freebuds": Profile(
        "Huawei FreeBuds Pro",
        unverified_isolation=True,
        isolation={
            "off": "FreebudsPro_(DIC_NNRN_2_ANC_1)_ANCOFF_Measurement1.mat",
            "anc": "FreebudsPro_(DIC_NNRN_2_ANC_1)_ANCON_Measurement1.mat",
            "aware": "FreebudsPro_(DIC_NNRN_2_ANC_1)_AwarenessMode_Measurement1.mat",
        },
    ),
    "dimension": Profile(
        "Dolby Dimension",
        unverified_isolation=True,
        isolation={
            "off": "DolbyDimension_(DCC_NNRN_5_ANC_1)_ANCOFF_Measurement1.mat",
            "anc": "DolbyDimension_(DCC_NNRN_5_ANC_1)_ANCON_Measurement1.mat",
            "aware": "DolbyDimension_(DCC_NNRN_5_ANC_1)_TP_Measurement1.mat",
        },
    ),
}
