#!/bin/bash
echo "Cleaning and reinstalling Hermes to fetch missing dDSYMs..."

cd ios

# Remove existing Pods to force fresh install
rm -rf Pods
rm -rf Podfile.lock

# Clean CocoaPods cache for hermes-engine specifically
pod cache clean hermes-engine --all

# Reinstall Pods
pod install --repo-update

cd ..

echo "Done! Please verify if 'ios/Pods/hermes-engine' now contains the dSYM files."
